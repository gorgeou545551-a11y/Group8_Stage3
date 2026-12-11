// Run only against a disposable app/database with db/sample-data.sql and db/motion-v3-demo-themes.sql.
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const assert = require('node:assert/strict');
const { mkdir } = require('node:fs/promises');
const { resolve } = require('node:path');

const url = process.env.RESORT_BROWSER_URL;
const failureUrl = process.env.RESORT_BROWSER_FAILURE_URL;
const storyPath = '/webjars/group8-resort/motion-v2/story-full.html';
assert.ok(url && failureUrl, 'Set RESORT_BROWSER_URL and RESORT_BROWSER_FAILURE_URL for the disposable apps.');
const output = resolve(process.env.RESORT_BROWSER_OUTPUT || 'target/motion-v3-browser');
const settings = { headless: true, channel: process.env.RESORT_BROWSER_CHANNEL || undefined };
const names = ['Coral Sunrise', 'Summer in Bloom', 'Woodland Hideaway', 'Starlight Retreat', 'Little Explorers', 'Moonlit Soak'];
const violations = {};
const errors = [];
const now = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', dateStyle: 'short' })
  .formatToParts(new Date());
const part = name => Number(now.find(item => item.type === name).value);
const stamp = Date.now().toString(36);
const offset = 31 + Math.floor(Math.random() * 75) * 10;
function date(days) {
  return new Date(Date.UTC(part('year'), part('month') - 1, part('day') + days)).toISOString().slice(0, 10);
}
const stay = days => new URLSearchParams({ checkIn: date(offset + days), checkOut: date(offset + days + 2), guests: '2' });

async function open(page, path) {
  const response = await page.goto(path);
  assert.equal(response.status(), 200, path);
}

async function login(page, email, password = 'ResortDemo8') {
  await open(page, '/login');
  await page.locator('input[name=email]').fill(email);
  await page.locator('input[name=password]').fill(password);
  await page.locator('form[action="/login"] button[type=submit], form[action="/login"] button:not([type])').click();
  await page.waitForURL(/\/home$/);
}

async function scan(page, label) {
  await page.evaluate(async () => {
    const main = document.querySelector('main');
    const animations = main?.getAnimations({ subtree: true }) ?? [];
    await Promise.allSettled(animations.filter(animation => animation.effect.getTiming().iterations !== Infinity)
      .map(animation => animation.finished));
  });
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  violations[label] = result.violations.map(item => ({
    id: item.id, impact: item.impact, nodes: item.nodes.map(node => node.target)
  }));
}

function attach(page) {
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 500) errors.push(response.status() + ' ' + response.url());
  });
  return page;
}

async function fit(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), page.url());
}

async function pay(page, capture = false) {
  await page.getByRole('link', { name: 'Make payment' }).click();
  const display = page.locator('.hold-dial [data-hold-display]');
  await display.waitFor();
  await page.waitForFunction(() => /\d+:\d{2}/.test(document.querySelector('.hold-dial [data-hold-display]').textContent));
  const initial = await display.innerText();
  await page.waitForFunction(before => document.querySelector('.hold-dial [data-hold-display]').textContent !== before, initial);
  if (capture) await page.screenshot({ path: resolve(output, 'hold-payment-desktop.png') });
  if (await page.locator('[data-method-tiles]').isVisible()) {
    await page.locator('[data-method-tiles] button[data-method=Alipay]').click();
  } else {
    await page.locator('select[name=method]').selectOption('Alipay');
  }
  await page.getByRole('button', { name: 'Submit payment' }).click();
}

async function group(page, days) {
  await open(page, '/rooms?' + stay(days));
  const coral = page.locator('.collection-results article').filter({ hasText: 'Coral Sunrise' });
  await coral.getByRole('checkbox').check();
  const explorers = page.locator('.collection-results article').filter({ hasText: 'Little Explorers' });
  await explorers.getByRole('checkbox').check();
  await open(page, '/rooms?' + stay(days) + '&type=DELUXE');
  assert.match(await page.locator('[data-selection-count]').innerText(), /2 rooms selected.*outside these results/);
  await page.getByRole('button', { name: 'Continue to guest details' }).click();
  const first = page.locator('.group-guest-list').getByRole('group', { name: /Coral Sunrise/ });
  const second = page.locator('.group-guest-list').getByRole('group', { name: /Little Explorers/ });
  assert.equal(await first.getByLabel('Guest count').inputValue(), '2');
  assert.equal(await page.getByRole('checkbox', { name: /Coral Sunrise/ }).isChecked(), true);
  await page.locator('[data-room-category]').selectOption('Coral Sunrise');
  await page.locator('[data-room-quantity]').fill('0');
  await page.getByRole('button', { name: 'Set quantity' }).click();
  assert.equal(await page.locator('[data-group-count]').textContent(), '1');
  await page.locator('[data-room-quantity]').fill('1');
  await page.getByRole('button', { name: 'Set quantity' }).click();
  await first.getByLabel('Guest name').fill('QA Coral ' + stamp);
  await second.getByLabel('Guest count').fill('4');
  await second.getByLabel('Guest name').fill('QA Explorers ' + stamp);
  await page.getByLabel('Contact phone').fill('+86 123 456 7890');
  assert.equal(await page.locator('[data-group-count]').textContent(), '2');
  assert.match(await page.locator('[data-group-total]').textContent(), /3,060\.00/);
  assert.match(await page.locator('[data-group-saving]').textContent(), /340\.00/);

  if (days === 0) {
    await scan(page, 'group checkout');
    await page.screenshot({ path: resolve(output, 'group-desktop.png') });
    // Submit an out-of-capacity form through the normal endpoint and verify server-side rejection.
    await second.getByLabel('Guest count').evaluate(input => { input.max = '8'; });
    await second.getByLabel('Guest count').fill('5');
    await page.getByRole('button', { name: /Hold selected rooms/ }).click();
    await page.getByRole('alert').getByText(/cannot accommodate/).waitFor();
    await second.getByLabel('Guest count').fill('4');
  }

  await page.getByRole('button', { name: /Hold selected rooms/ }).click();
  await page.waitForURL(/\/customer\/bookings\/\d+$/);
  await page.getByText('QA Explorers ' + stamp + ' · 4 guest(s)', { exact: true }).waitFor();
  assert.equal(await page.locator('.booking-unit-list li').count(), 2);
  return new URL(page.url()).pathname;
}

async function newPage(browser, settings) {
  return attach(await (await browser.newContext(settings)).newPage());
}

async function catalogue(page, viewport) {
  await open(page, '/rooms?' + stay(8));
  await fit(page);
  await page.evaluate(() => document.fonts.ready);
  const form = page.locator('[data-catalogue-search]');
  assert.equal((await form.locator('[data-catalogue-nights]').innerText()).trim(), '2 nights');
  const cards = page.locator('.collection-results article');
  const photos = await cards.first().locator('img').evaluate(image => {
    const rect = image.getBoundingClientRect();
    return { ratio: rect.width / rect.height, width: rect.width / image.closest('article').getBoundingClientRect().width };
  });
  assert.ok(Math.abs(photos.ratio - 1.44) < .06, JSON.stringify(photos));
  if (viewport === 'desktop') assert.ok(photos.width > .24 && photos.width < .30, JSON.stringify(photos));
  await page.screenshot({ path: resolve(output, 'p1-rooms-' + viewport + '.png') });
  await cards.first().scrollIntoViewIfNeeded();
  await cards.nth(1).scrollIntoViewIfNeeded();
  await Promise.all([0, 1].map(index => cards.nth(index).locator('img').evaluate(image => image.decode())));
  await cards.nth(1).evaluate(async card => {
    await Promise.allSettled(card.getAnimations().map(animation => animation.finished));
  });
  await page.screenshot({ path: resolve(output, 'p2-card-list-' + viewport + '.png') });
  if (viewport === 'desktop') {
    await page.getByRole('button', { name: 'Price: high to low' }).click();
    await page.waitForURL(url => url.searchParams.get('sort') === 'price-desc');
    const prices = (await cards.locator('.catalogue-card-actions strong').allTextContents())
      .map(amount => Number(amount.replace('CNY ', '')));
    assert.deepEqual(prices, [...prices].sort((a, b) => b - a));
    assert.match(await page.locator('.catalogue-results-heading p').innerText(), new RegExp(prices.length + ' shown'));
  }

  await form.locator('[name=minPrice]').fill('750');
  await form.locator('[name=maxPrice]').fill('800');
  await form.getByRole('radio', { name: 'Deluxe' }).check();
  await form.getByRole('checkbox', { name: 'Wi-Fi' }).check();
  await form.locator('[name=theme]').selectOption('coral-sunrise');
  await form.getByRole('button', { name: 'Search', exact: true }).click();
  await page.waitForURL(url => url.searchParams.get('theme') === 'coral-sunrise');
  assert.equal(await cards.count(), 1);
  const price = await cards.first().locator('.catalogue-card-actions strong').innerText();
  await cards.getByRole('link', { name: /View details/ }).click();
  await page.getByRole('heading', { name: 'Room overview' }).waitFor();
  await fit(page);
  assert.equal(await page.locator('.reservation-panel .display-price').innerText(), price);
  assert.equal(await page.locator('.reservation-panel [data-status]').getAttribute('data-status'), 'AVAILABLE');
  assert.match(await page.locator('.reservation-panel').innerText(), new RegExp(date(offset + 8)));
  const overview = page.getByRole('region', { name: 'Room overview' });
  assert.match(await overview.innerText(), /Up to 2 guests[\s\S]*In-room amenities[\s\S]*Wi-Fi/);
  assert.deepEqual(await overview.locator('dt').allTextContents(),
    ['Capacity', 'Meal service', 'In-room amenities', 'Room layout', 'Floor area', 'Bed details', 'Description']);
  const bookingInfo = page.getByRole('region', { name: 'Booking information' });
  assert.match(await bookingInfo.innerText(), /1 to 30 nights[\s\S]*10 minutes[\s\S]*Before you arrive/);
  assert.equal(await bookingInfo.locator('ol li').count(), 4);
  assert.equal(await page.getByRole('navigation', { name: 'Main navigation' })
    .locator('.site-links a[aria-current="page"]').textContent(), 'Room');
  if (viewport === 'desktop') await scan(page, 'room details');
  await page.screenshot({ path: resolve(output, 'p3-room-detail-' + viewport + '.png'), fullPage: true });
  await page.getByRole('link', { name: /Back to rooms/ }).click();
  const returned = new URL(page.url()).searchParams;
  assert.equal(returned.get('theme'), 'coral-sunrise');
  assert.equal(returned.get('amenity'), 'WIFI');
  assert.equal(returned.get('minPrice'), '750');
  if (viewport === 'desktop') assert.equal(returned.get('sort'), 'price-desc');
}

async function run() {
  await mkdir(output, { recursive: true });
  const browser = await chromium.launch(settings);
  try {
    const desktop = await newPage(browser, { baseURL: url, viewport: { width: 1440, height: 900 } });
    await open(desktop, '/');
    assert.equal(new URL(desktop.url()).pathname, storyPath);
    await desktop.waitForFunction(() => window.ResortStoryV2?.engine === 'gsap');
    await desktop.getByRole('link', { name: 'Enter resort' }).click();
    await desktop.waitForURL('**/home');
    const nav = desktop.getByRole('navigation', { name: 'Main navigation' });
    assert.equal(await nav.getByRole('link', { name: 'Home', exact: true }).getAttribute('aria-current'), 'page');
    const scrollCue = desktop.getByRole('link', { name: 'Scroll to discover' });
    assert.equal(await scrollCue.getAttribute('href'), '#availability');
    await desktop.screenshot({ path: resolve(output, 'home-opening-desktop.png'), animations: 'disabled' });
    await desktop.mouse.wheel(0, 230);
    await desktop.waitForFunction(() => {
      const opening = document.querySelector('[data-home-opening]');
      return Number(opening.style.getPropertyValue('--opening-zoom')) > 1
        && parseFloat(opening.style.getPropertyValue('--opening-first')) < 0;
    });
    await desktop.screenshot({ path: resolve(output, 'home-scroll-desktop.png'), animations: 'disabled' });
    await desktop.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await desktop.waitForFunction(() => Number(document.querySelector('[data-home-opening]').style.getPropertyValue('--opening-zoom')) === 1);
    const datesButton = desktop.getByRole('button', { name: /Check availability/ });
    assert.ok(await datesButton.evaluate(button => button.getBoundingClientRect().bottom <= innerHeight));
    await datesButton.click();
    await desktop.waitForURL(/\/rooms\?/);
    assert.deepEqual(await nav.locator('.site-links a').allTextContents(), ['Home', 'Room', 'Membership']);
    assert.equal(await nav.getByRole('link', { name: 'Room', exact: true }).getAttribute('aria-current'), 'page');
    assert.equal(await nav.getByRole('link', { name: 'Home', exact: true }).getAttribute('href'), '/');
    assert.equal(await nav.getByRole('link', { name: 'Membership', exact: true }).getAttribute('href'), '/customer/membership');
    assert.equal(await nav.getByRole('link', { name: 'Register' }).getAttribute('href'), '/register');
    assert.equal(await nav.getByRole('link', { name: 'Sign in' }).getAttribute('href'), '/login');
    assert.equal(await nav.getByRole('link', { name: 'Facilities' }).count(), 0);
    await desktop.locator('.site-header').screenshot({ path: resolve(output, 'p5-navigation-desktop.png') });
    await desktop.getByRole('link', { name: 'Discover the resort experience' }).click();
    assert.equal(new URL(desktop.url()).hash, '#resort-experience');
    await desktop.locator('#resort-experience').screenshot({ path: resolve(output, 'explore-experience.png') });
    await desktop.getByRole('link', { name: 'Explore the experience' }).click();
    assert.equal(new URL(desktop.url()).pathname, storyPath);
    await desktop.waitForFunction(() => window.ResortStoryV2?.engine === 'gsap');
    await desktop.waitForFunction(() => window.ResortAutoplay?.running);
    await desktop.mouse.wheel(0, 120);
    await desktop.waitForFunction(() => !window.ResortAutoplay.running);
    assert.equal(await desktop.locator('[data-jump]').count(), 11);
    for (let i = 0; i < 11; i++) {
      await desktop.locator('[data-jump]').nth(i).click();
      await desktop.waitForFunction(scene => document.querySelector('[data-story]').dataset.scene === String(scene), i + 1);
    }
    assert.deepEqual(await desktop.locator('.gallery-concept h3').allTextContents(), names);
    const sharedPhoto = await desktop.evaluate(() => {
      const widthAt = chapter => {
        window.ResortStoryV2.jump(chapter / 11);
        return document.querySelector('[data-deluxe]').getBoundingClientRect().width;
      };
      return { gallery: widthAt(3.98), detail: widthAt(4.65) };
    });
    assert.ok(sharedPhoto.detail > sharedPhoto.gallery * 1.25, JSON.stringify(sharedPhoto));
    await desktop.evaluate(() => window.ResortStoryV2.jump(3.65 / 11));
    await desktop.screenshot({ path: resolve(output, 'collection-desktop.png') });
    const performance = await desktop.evaluate(async () => {
      const intervals = [];
      let previous;
      for (let frame = 0; frame < 60; frame++) {
        const time = await new Promise(requestAnimationFrame);
        if (previous !== undefined) intervals.push(time - previous);
        previous = time;
        window.ResortStoryV2.jump((3.12 + 0.95 * frame / 59) / 11);
      }
      intervals.sort((a, b) => a - b);
      return { frames: intervals.length, p95Ms: intervals[Math.floor(intervals.length * 0.95)] };
    });
    assert.ok(performance.p95Ms < 85, JSON.stringify(performance));
    console.log('Desktop motion', JSON.stringify(performance));

    const mobile = await newPage(browser, {
      baseURL: url, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce'
    });
    const tablet = await newPage(browser, { baseURL: url, viewport: { width: 834, height: 1112 } });
    await catalogue(desktop, 'desktop');
    await catalogue(tablet, 'tablet');
    await catalogue(mobile, 'mobile');
    const menu = mobile.getByRole('button', { name: /^Menu/ });
    await menu.click();
    assert.equal(await menu.getAttribute('aria-expanded'), 'true');
    await mobile.locator('.site-header').screenshot({ path: resolve(output, 'p5-navigation-mobile.png') });
    await menu.press('Escape');
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
    await menu.click();
    const mobileNav = mobile.getByRole('navigation', { name: 'Main navigation' });
    await mobileNav.getByRole('link', { name: 'Home', exact: true }).click();
    await mobile.waitForURL(url => url.pathname === storyPath);
    await mobile.getByRole('link', { name: 'Enter resort' }).click();
    await mobile.waitForURL('**/home');
    await fit(mobile);
    await mobile.screenshot({ path: resolve(output, 'home-opening-mobile.png') });
    await mobile.getByRole('link', { name: 'Scroll to discover' }).click();
    await mobile.waitForURL(url => url.hash === '#availability');
    assert.equal(await mobile.locator('.home-opening-line > span').first().evaluate(line => getComputedStyle(line).translate), 'none');
    await menu.click();
    await mobileNav.getByRole('link', { name: 'Room', exact: true }).click();
    await mobile.waitForURL(url => url.pathname === '/rooms');
    await open(mobile, storyPath);
    assert.equal(await mobile.locator('.static-story article').count(), 11);
    assert.equal(await mobile.locator('[data-autoplay-toggle]:visible').count(), 0);
    await fit(mobile);
    await scan(mobile, 'reduced-motion story');
    await open(mobile, '/rooms?theme=coral-sunrise&minPrice=750&maxPrice=800&amenity=WIFI&type=DELUXE');
    assert.equal(await mobile.locator('.collection-results article').count(), 1);
    assert.deepEqual(await mobile.locator('.theme-collection h3').allTextContents(), names);
    await fit(mobile);
    await scan(mobile, 'mobile catalogue');
    await mobile.locator('.collection-results article').getByRole('link', { name: /View details/ }).click();
    await mobile.getByRole('link', { name: /Back to rooms/ }).click();
    const returned = new URL(mobile.url()).searchParams;
    assert.equal(returned.get('theme'), 'coral-sunrise');
    assert.equal(returned.get('minPrice'), '750');
    assert.equal(returned.get('maxPrice'), '800');
    assert.equal(returned.get('amenity'), 'WIFI');
    await mobile.getByRole('link', { name: 'Moonlit Soak', exact: true }).click();
    await mobile.getByText('AI-generated concept imagery.', { exact: true }).waitFor();
    assert.equal(await mobile.locator('.mobile-book-bar').count(), 0);
    await fit(mobile);
    await mobile.screenshot({ path: resolve(output, 'theme-mobile.png'), fullPage: true });

    const email = 'motion-' + stamp + '@example.test';
    const password = 'MotionBrowser8!';
    await open(mobile, '/register');
    await mobile.locator('input[name=name]').fill('Motion Guest');
    await mobile.locator('input[name=email]').fill(email);
    await mobile.locator('input[name=password]').fill(password);
    await mobile.getByRole('button', { name: 'Register', exact: true }).click();
    await mobile.waitForURL(/\/login\?registered$/);
    await login(mobile, email, password);
    await open(mobile, '/customer/membership');
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= 391));
    assert.equal(await mobile.locator('.membership-form [name=amount]').inputValue(), '99.00');
    assert.equal(await mobile.getByRole('button', { name: 'Pay membership fee' }).count(), 1);
    assert.equal(await mobile.locator('#membership-benefits .membership-form').count(), 1);
    await mobile.screenshot({ path: resolve(output, 'p4-membership-mobile.png'), fullPage: true });
    const gold = mobile.getByRole('tab', { name: /Gold/ });
    await mobile.getByRole('button', { name: 'Previous membership card' }).tap();
    assert.equal(await gold.getAttribute('aria-selected'), 'true');
    const goldBenefits = mobile.getByRole('tabpanel', { name: /Gold/ });
    assert.match(await goldBenefits.innerText(), /25 paid nights.*20% off/);
    await goldBenefits.getByText('2 PM late checkout', { exact: true }).waitFor();
    await mobile.locator('.membership-tiers').screenshot({ path: resolve(output, 'membership-gold-mobile.png') });
    await mobile.getByRole('button', { name: 'Next membership card' }).tap();
    assert.equal(await mobile.getByRole('tab', { name: 'Member', exact: true }).getAttribute('aria-selected'), 'true');
    await scan(mobile, 'inactive membership');
    await open(mobile, '/rooms?' + stay(6));
    await mobile.locator('.collection-results article').filter({ hasText: 'Room 101' })
      .getByRole('link', { name: 'View details for room 101' }).click();
    await mobile.getByRole('link', { name: 'Book this room', exact: true }).first().click();
    assert.equal(await mobile.locator('input[name=guestCount]').inputValue(), '2');
    await mobile.getByRole('button', { name: 'Hold room for 10 minutes' }).click();
    await mobile.waitForURL(/\/customer\/bookings\/\d+$/);
    await mobile.getByText('Motion Guest · 2 guest(s)', { exact: true }).waitFor();
    await fit(mobile);

    await login(desktop, 'member@example.test');
    assert.equal(await nav.getByRole('link', { name: 'Home', exact: true }).getAttribute('aria-current'), 'page');
    await nav.getByRole('link', { name: 'Membership', exact: true }).click();
    await desktop.waitForURL('**/customer/membership');
    assert.equal(await nav.getByRole('link', { name: 'Membership', exact: true }).getAttribute('aria-current'), 'page');
    assert.equal(await desktop.getByRole('button', { name: 'Pay membership fee' }).count(), 0);
    assert.match(await desktop.locator('.membership-benefits-band').innerText(), /10% off room charges/);
    await desktop.getByRole('link', { name: 'Explore member benefits' }).click();
    assert.equal(new URL(desktop.url()).hash, '#membership-benefits');
    const memberCard = desktop.getByRole('tab', { name: /Member/ });
    await memberCard.focus();
    await memberCard.press('ArrowRight');
    const silver = desktop.getByRole('tab', { name: /Silver/ });
    assert.equal(await silver.getAttribute('aria-selected'), 'true');
    const silverBenefits = desktop.getByRole('tabpanel', { name: /Silver/ });
    assert.match(await silverBenefits.innerText(), /10 paid nights[\s\S]*15% off room charges[\s\S]*Priority for late checkout/);
    await desktop.waitForFunction(() => document.querySelector('[data-membership-picker]').getAnimations().length === 0);
    await desktop.locator('.membership-tiers').screenshot({ path: resolve(output, 'membership-silver-desktop.png'), animations: 'disabled' });
    await silver.press('Home');
    assert.equal(await memberCard.getAttribute('aria-selected'), 'true');
    await desktop.waitForFunction(() => document.querySelector('[data-membership-picker]').getAnimations().length === 0);
    await desktop.locator('.membership-deck a[href="#tier-gold"]').filter({visible: true}).first().click();
    assert.equal(await desktop.getByRole('tab', { name: 'Gold Elite' }).getAttribute('aria-selected'), 'true');
    await memberCard.click();
    await desktop.waitForFunction(() => document.querySelector('[data-membership-picker]').getAnimations().length === 0);
    await desktop.locator('.membership-tiers').screenshot({ path: resolve(output, 'membership-cards-desktop.png'), animations: 'disabled' });
    await scan(desktop, 'active membership');
    await desktop.evaluate(() => scrollTo(0, 0));
    await desktop.screenshot({ path: resolve(output, 'p4-membership-desktop.png'), fullPage: true });
    const confirmed = await group(desktop, 0);
    await pay(desktop, true);
    await desktop.waitForURL(url + confirmed);
    await desktop.getByRole('heading', { name: 'Payment receipt (simulated)' }).waitFor();
    await scan(desktop, 'confirmation');
    await desktop.screenshot({ path: resolve(output, 'confirmation-desktop.png') });
    await open(desktop, '/customer/bookings');
    await desktop.getByText('Room DEMO-T05 · 4 guest(s)', { exact: true }).first().waitFor();
    await login(mobile, 'staff@example.test');
    await open(mobile, '/staff/bookings?bookingId=' + confirmed.split('/').at(-1));
    await mobile.getByText('DEMO-T05 · QA Explorers ' + stamp + ' · 4 guest(s)', { exact: true }).waitFor();
    await open(mobile, '/staff/rooms?date=' + date(offset));
    await mobile.getByText('Peak rooms reserved: 2', { exact: true }).waitFor();
    await fit(mobile);
    await scan(mobile, 'mobile staff inventory');

    const failure = await newPage(browser, { baseURL: failureUrl });
    await login(failure, 'member@example.test');
    const held = await group(failure, 3);
    await pay(failure);
    await failure.getByRole('alert').getByText(/simulated payment failed/).waitFor();
    await open(failure, held);
    await failure.getByRole('link', { name: 'Make payment' }).waitFor();
    assert.equal(await failure.getByRole('heading', { name: 'Payment receipt (simulated)' }).count(), 0);

    console.log('Accessibility', JSON.stringify(violations));
    assert.deepEqual(errors, []);
    assert.equal(Object.values(violations).flat().filter(issue => ['serious', 'critical'].includes(issue.impact)).length, 0);
    console.log('PASS: 11 scenes, autoplay interruption, mobile/reduced motion, theme filters, registration, guest counts, group quote, database-backed payment paths and staff synchronization.');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
