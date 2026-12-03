from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
root=Path(__file__).resolve().parent.parent
out=root/'docs/motion-v2/phase2';out.mkdir(parents=True,exist_ok=True)
preview=Path(sys.argv[1]);html=preview.read_text();results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1440,900),(1366,768),(1920,1080),(390,844),(320,640),(844,390)]:
  page=b.new_page(viewport={'width':w,'height':h});err=[];page.on('pageerror',lambda e:err.append(str(e)));page.set_content(html,wait_until='load');page.wait_for_timeout(1200)
  info=page.evaluate('''()=>({engine:ResortStoryV2.engine,overflow:document.documentElement.scrollWidth-innerWidth,broken:[...document.images].filter(i=>!i.complete||!i.naturalWidth).length})''');info.update(viewport=f'{w}x{h}',errors=err)
  assert info['overflow']<=0 and info['broken']==0 and not err,info
  if w>=900 and h>600:
   assert info['engine']=='native';page.evaluate('window.nodes=[...document.querySelectorAll("[data-hero],[data-avatar],[data-deluxe],[data-search]")]');seq=[]
   for i,t in enumerate([0,1.26,1.72,2.46,2.70,3.18,3.48,3.79,4.12,4.35,4.92,3.48,1.26,0]):
    page.evaluate(f'ResortStoryV2.jump({t}/5)');page.wait_for_timeout(40)
    d=page.evaluate('''()=>({p:ResortStoryV2.progress,scene:document.querySelector('[data-story]').dataset.scene,same:window.nodes.every((e,i)=>e===[...document.querySelectorAll('[data-hero],[data-avatar],[data-deluxe],[data-search]')][i]),rects:window.nodes.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}),account:document.querySelector('[data-account-title]').textContent,dates:[...document.querySelectorAll('[data-in],[data-out],[data-guests]')].map(e=>e.textContent)})''');seq.append(d);assert abs(d['p']-t/5)<.01 and d['same'],d
    if w==1440 and i in [0,1,2,3,5,6,7,8,10]:page.screenshot(path=str(out/f'scene-{i:02}.png'))
   assert seq[0]['rects']==seq[-1]['rects'] and seq[6]['rects']==seq[11]['rects'] and seq[1]['rects']==seq[12]['rects'];info['sequence']=seq
   page.locator('[data-jump="4"]').click();page.wait_for_timeout(80);assert page.evaluate('ResortStoryV2.progress')>.95
   page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(80);assert page.evaluate('ResortStoryV2.engine')=='static';page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(80);assert page.evaluate('ResortStoryV2.engine')=='native';page.evaluate('ResortStoryV2.destroy()');assert page.evaluate('ResortStoryV2.engine')=='static';page.evaluate('ResortStoryV2.boot(true)');page.wait_for_timeout(80);assert page.evaluate('ResortStoryV2.engine')=='native';info['jump_resize_remount']='PASS'
  else:
   assert info['engine']=='static';assert page.locator('.static-story article').count()==5;assert page.locator('.static-story').is_visible()
   if w==390:page.screenshot(path=str(out/'mobile.png'))
  assert not err;results.append(info);page.close()
 for kwargs in [{'reduced_motion':'reduce'},{'java_script_enabled':False}]:
  page=b.new_page(viewport={'width':1440,'height':900},**kwargs);page.set_content(html,wait_until='load');assert page.locator('.static-story').is_visible() and not page.locator('.story-stage').is_visible();results.append({'mode':kwargs,'static':'PASS'});page.close()
 b.close()
(out/'browser-check.json').write_text(json.dumps(results,indent=2));print('PASS: six viewport sizes, reverse geometry, identity continuity, chapter jump, resize, lifecycle, reduced motion, no JS')
