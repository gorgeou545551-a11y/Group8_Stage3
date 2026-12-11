// Non-mutating route / autoplay smoke against the actual locally running Spring Boot app.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const base=process.env.RESORT_BROWSER_URL||'http://127.0.0.1:8080';
 const browser=await chromium.launch({channel:process.argv[2]||'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const entry=await page.goto(base+'/');assert.equal(entry.status(),200);
  assert.equal(new URL(page.url()).pathname,'/webjars/group8-resort/motion-v2/story-full.html');
  await page.waitForFunction(()=>window.ResortAutoplay?.running===true);await page.waitForTimeout(500);assert.ok(await page.evaluate(()=>scrollY>20));
  await page.mouse.wheel(0,150);await page.waitForFunction(()=>!window.ResortAutoplay.running);
  await page.evaluate(()=>document.querySelector('#finish').scrollIntoView());await page.locator('.guest-voices').waitFor();assert.equal(await page.locator('.review-group:not(.review-duplicate) article').count(),8);
  assert.equal(await page.locator('[data-real]').getAttribute('href'),'/rooms');await page.locator('[data-real]').click();assert.equal(new URL(page.url()).pathname,'/rooms');
  await page.goto(base+'/?autoplay=0');assert.equal(new URL(page.url()).searchParams.get('autoplay'),'0');
  const reserve=page.getByRole('link',{name:'Find a room',exact:true});await reserve.click();
  assert.equal(new URL(page.url()).pathname,'/home');assert.equal(new URL(page.url()).hash,'#availability');
  assert.ok(await page.locator('body.resort-home').count());assert.equal(errors.length,0,errors.join('\n'));
  console.log('PASS: live root, autoplay, interrupt, review block, real booking CTA, retained home.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
