// Run only against a disposable app/database with db/sample-data.sql and db/motion-v3-demo-themes.sql.
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const assert = require('node:assert/strict');
const { mkdir } = require('node:fs/promises');
const { resolve } = require('node:path');

const url = process.env.RESORT_BROWSER_URL;
const failureUrl = process.env.RESORT_BROWSER_FAILURE_URL;
assert.ok(url && failureUrl, 'Set RESORT_BROWSER_URL and RESORT_BROWSER_FAILURE_URL for the disposable apps.');
const output = resolve('target', 'motion-v3-browser');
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

async function pay(page) {
  await page.getByRole('link', { name: 'Make payment' }).click();
  await page.locator('.hold-dial [data-hold-display]').waitFor();
  await page.waitForFunction(() => /\d+:\d{2}/.test(document.querySelector('.hold-dial [data-hold-display]').textContent));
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
  await coral.getByRole('link', { name: /Coral Sunrise/ }).click();
  await page.getByRole('link', { name: /Add this room to a group reservation/ }).click();
  const first = page.getByRole('group', { name: /Coral Sunrise/ });
  const second = page.getByRole('group', { name: /Little Explorers/ });
  assert.equal(await first.getByLabel('Guest count').inputValue(), '2');
  assert.equal(await first.getByRole('checkbox').isChecked(), true);
  await first.getByLabel('Guest name').fill('QA Coral ' + stamp);
  await second.getByRole('checkbox').check();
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
    await page.getByRole('group', { name: /Little Explorers/ }).getByLabel('Guest count').fill('4');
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

async function run() {
  await mkdir(output, { recursive: true });
  const browser = await chromium.launch(settings);
  try {
    const desktop = await newPage(browser, { baseURL: url, viewport: { width: 1440, height: 900 } });
    await open(desktop, '/');
    assert.match(desktop.url(), /motion-v2\/story-full\.html$/);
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
    await open(mobile, '/');
    assert.equal(await mobile.locator('.static-story article').count(), 11);
    assert.equal(await mobile.locator('[data-autoplay-toggle]:visible').count(), 0);
    await fit(mobile);
    await scan(mobile, 'reduced-motion story');
    await open(mobile, '/rooms?theme=coral-sunrise&minPrice=750&maxPrice=800&amenity=WIFI&type=DELUXE');
    assert.equal(await mobile.locator('.collection-results article').count(), 1);
    assert.deepEqual(await mobile.locator('.theme-collection h3').allTextContents(), names);
    await fit(mobile);
    await scan(mobile, 'mobile catalogue');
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
    await open(mobile, '/rooms?' + stay(6));
    await mobile.locator('.collection-results article').filter({ hasText: 'Room 101' })
      .getByRole('link', { name: 'Room 101' }).click();
    await mobile.getByRole('link', { name: 'Book this room', exact: true }).first().click();
    assert.equal(await mobile.locator('input[name=guestCount]').inputValue(), '2');
    await mobile.getByRole('button', { name: 'Hold room for 10 minutes' }).click();
    await mobile.waitForURL(/\/customer\/bookings\/\d+$/);
    await mobile.getByText('Motion Guest · 2 guest(s)', { exact: true }).waitFor();
    await fit(mobile);

    await login(desktop, 'member@example.test');
    const confirmed = await group(desktop, 0);
    await pay(desktop);
    await desktop.waitForURL(url + confirmed);
    await desktop.getByRole('heading', { name: 'Payment receipt (simulated)' }).waitFor();
    await scan(desktop, 'confirmation');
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
