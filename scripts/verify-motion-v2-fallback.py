from playwright.sync_api import sync_playwright
from pathlib import Path
import json, base64, tempfile, subprocess, sys, os
root=Path(__file__).resolve().parent.parent;out=root/'docs/motion-v2/phase1';out.mkdir(parents=True,exist_ok=True);tmp=tempfile.TemporaryDirectory();preview=Path(tmp.name)/'preview.html';subprocess.run([sys.executable,str(root/'scripts/export-motion-v2-preview.py'),str(preview)],check=True)
def html_with_assets():
 s=preview.read_text().replace(' data-native-preview','')
 # The package is absent: dynamically requested vendor script must fail and trigger native fallback.
 return s
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1440,900),(1366,768),(1920,1080),(390,844),(320,640),(844,390)]:
  page=b.new_page(viewport={'width':w,'height':h});err=[];page.on('pageerror',lambda e:err.append(str(e)));page.set_content(html_with_assets(),wait_until="load");page.wait_for_timeout(300);page.evaluate('document.fonts.ready');
  info=page.evaluate('''()=>({engine:ResortMotionLab.engine,overflow:document.documentElement.scrollWidth-innerWidth,images:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).length,staticVisible:!!document.querySelector('.static-story').offsetHeight})''');info.update(viewport=f'{w}x{h}',errors=err)
  assert info['overflow']<=0 and info['images']==0 and not err
  if w>=900 and h>600:
   assert info['engine']=='native'
   page.evaluate('window.photoNode=document.querySelector("[data-shared]")');seq=[]
   for i,t in enumerate([0,.23,.5,.74,1,.5,0]):
    page.evaluate(f'ResortMotionLab.jump({t})');page.wait_for_timeout(90)
    d=page.evaluate('''()=>({p:ResortMotionLab.progress,photoSame:window.photoNode===document.querySelector('[data-shared]'),rect:(()=>{const r=document.querySelector('[data-shared]').getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(x=>Math.round(x))})(),current:[...document.querySelectorAll('[aria-current=step]')].map(e=>e.textContent)})''');seq.append(d);assert abs(d['p']-t)<.015 and d['photoSame']
    if w==1440 and i in [0,2,4]:page.screenshot(path=str(out/f'lab-{i//2+1}.png'))
   assert seq[0]['rect']==seq[-1]['rect'] and seq[2]['rect']==seq[5]['rect'];info['sequence']=seq
   page.evaluate('ResortMotionLab.jump(.5)');page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(150);assert page.evaluate('ResortMotionLab.engine')=='static';page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(150);assert page.evaluate('ResortMotionLab.engine')=='native';page.evaluate('ResortMotionLab.destroy()');assert page.evaluate('ResortMotionLab.engine')=='static';page.evaluate('ResortMotionLab.boot(true)');page.wait_for_timeout(150);assert page.evaluate('ResortMotionLab.engine')=='native';page.locator('[data-jump="1"]').evaluate('e=>e.click()');page.wait_for_timeout(100);assert page.evaluate('ResortMotionLab.progress')>.98;info['resize_destroy_remount_jump']='PASS'
  else:
   assert info['engine']=='static' and info['staticVisible'];
   if w==390:page.locator('.static-story').screenshot(path=str(out/'lab-mobile.png'))
  assert not err;results.append(info);page.close()
 for kwargs in [{'reduced_motion':'reduce'},{'java_script_enabled':False}]:
  page=b.new_page(viewport={'width':1440,'height':900},**kwargs);page.set_content(html_with_assets(),wait_until="load");page.wait_for_timeout(150);assert page.locator('.static-story').is_visible() and not page.locator('.stage').is_visible();results.append({'mode':kwargs,'static':'PASS','articles':page.locator('.static-story article').count()});page.close()
 page=b.new_page(viewport={'width':1440,'height':900});page.set_content(preview.read_text(),wait_until="load");page.wait_for_timeout(250);assert page.evaluate('ResortMotionLab.engine')=='native';page.evaluate('ResortMotionLab.jump(.5)');page.wait_for_timeout(100);page.screenshot(path=str(out/'standalone.png'));results.append({'standalone':'PASS'});page.close();b.close()
(out/'browser-check.json').write_text(json.dumps(results,indent=2));print(json.dumps(results,indent=2))
