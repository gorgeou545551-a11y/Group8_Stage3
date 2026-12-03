"""Actual Chromium checks using self-contained HTML, no external network or business backend."""
import base64, json, re, sys, os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
v=root/'src/main/resources/META-INF/resources/webjars/group8-resort/motion-v2'
out=root/'docs/motion-v2/phase6';out.mkdir(exist_ok=True)

def bundle(stem,css,script):
 s=(v/f'{stem}.html').read_text();s=s.replace(f'<link rel="stylesheet" href="{css}">','<style>'+re.sub(r'@font-face\{[^}]*\}','',(v/css).read_text())+'</style>');s=s.replace(f'<script defer src="motion-v2.js"></script><script defer src="{script}"></script>','')
 code='\n;\n'.join((v/'vendor'/f'{name}.min.js').read_text() for name in ['gsap','ScrollTrigger','Flip','SplitText'])+'\n;\n'+(v/'motion-v2.js').read_text()+'\n;\n'+(v/script).read_text()
 s=s.replace('</body>','<script>'+code.replace('</script','<\\/script')+'</script></body>')
 for img in v.parent.glob('*.webp'): s=s.replace('../'+img.name,'data:image/webp;base64,'+base64.b64encode(img.read_bytes()).decode())
 return s

html=Path(sys.argv[1]).read_text(encoding='utf-8').replace('<html lang="en">','<html lang="en" data-autoplay-disabled>'); result={'checks':[],'errors':[]}
with sync_playwright() as p:
 opts={'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage']}
 exe=os.getenv('CHROMIUM_PATH');
 if exe: opts['executable_path']=exe
 elif Path('/usr/bin/chromium').exists():opts['executable_path']='/usr/bin/chromium'
 b=p.chromium.launch(**opts)
 def check(name,fn):
  try: data=fn();result['checks'].append({'name':name,'status':'PASS','details':data});print('PASS',name,flush=True)
  except Exception as e:result['checks'].append({'name':name,'status':'FAIL','details':str(e)}); print('FAIL',name,str(e),flush=True)
 def engine_page(s,w=1440,h=900,reduced='no-preference'):
  pg=b.new_page(viewport={'width':w,'height':h},reduced_motion=reduced);pg.on('pageerror',lambda e:result['errors'].append(str(e)));pg.set_content(s);return pg
 def prior(stem,css,script,obj,selector,triggerid):
  pg=engine_page(bundle(stem,css,script));
  try:
   pg.wait_for_function(f"window.{obj}?.engine==='gsap'",timeout=8000);assert pg.evaluate('gsap.version')=='3.13.0'; pg.evaluate(f"window.photo=document.querySelector('{selector}')")
   samples=[]
   for f in [0,.25,.5,.75,1,.5,0]:
    pg.evaluate(f'{obj}.jump({f})');pg.wait_for_timeout(90);d=pg.evaluate(f'''()=>({{p:{obj}.progress,same:photo===document.querySelector('{selector}'),rect:[photo.offsetWidth,photo.offsetHeight,...[photo.getBoundingClientRect().x,photo.getBoundingClientRect().y].map(Math.round)],triggers:ScrollTrigger.getAll().filter(t=>t.vars.id==='{triggerid}').length}})'''); assert abs(d['p']-f)<.025 and d['same'] and d['triggers']==1,d;samples.append(d)
   assert samples[0]['rect']==samples[-1]['rect'] and samples[2]['rect']==samples[-2]['rect'],samples
   pg.set_viewport_size({'width':390,'height':844});pg.wait_for_function(f"{obj}.engine==='static'");assert pg.evaluate(f"!ScrollTrigger.getById('{triggerid}')");pg.set_viewport_size({'width':1440,'height':900});pg.wait_for_function(f"{obj}.engine==='gsap'");pg.evaluate(f'{obj}.destroy()');assert pg.evaluate(f"!ScrollTrigger.getById('{triggerid}')");pg.evaluate(f'{obj}.boot()');pg.wait_for_function(f"{obj}.engine==='gsap'");assert pg.evaluate(f"ScrollTrigger.getAll().filter(t=>t.vars.id==='{triggerid}').length===1");return samples
  finally:pg.close()
 check('Phase 1 actual GSAP lifecycle and reverse geometry',lambda:prior('lab','motion-v2.css','lab.js','ResortMotionLab','[data-shared]','resort-shared-lab'))
 check('Phase 2 actual GSAP lifecycle and reverse geometry',lambda:prior('story','story.css','story.js','ResortStoryV2','[data-deluxe]','resort-story-phase2'))
 def desktop(w,h):
  pg=engine_page(html,w,h);
  try:
   pg.wait_for_function("window.ResortStoryV2?.engine==='gsap'",timeout=8000);assert pg.evaluate('gsap.version')=='3.13.0'; assert pg.evaluate("[ScrollTrigger,Flip,SplitText].every(p=>p.version==='3.13.0')");pg.evaluate("window.nodes=['deluxe','avatar','clock','receipt','request-chip'].map(s=>document.querySelector('[data-'+s+']'))")
   states=[]
   times=[0,1.32,2.46,3.57,4.92,5.68,6.48,7.48,8.21,8.86,9.25,9.60,9.95,10.72,11,9.60,8.21,5.68,0]
   for t in times:
    pg.evaluate('(p)=>ResortStoryV2.jump(p)',t/11);pg.wait_for_timeout(80)
    d=pg.evaluate('''()=>({p:ResortStoryV2.progress,scene:document.querySelector('[data-story]').dataset.scene,triggers:ScrollTrigger.getAll().filter(t=>t.vars.id==='resort-story-phase3').length,overflow:document.documentElement.scrollWidth>innerWidth,same:nodes.every((n,i)=>n===document.querySelector('[data-'+['deluxe','avatar','clock','receipt','request-chip'][i]+']')),panels:[...document.querySelectorAll('.next-panel')].filter(e=>parseFloat(e.style.opacity)>.9).map(e=>({name:e.className,overflow:e.scrollHeight-e.clientHeight})),rect:[nodes[0].offsetWidth,nodes[0].offsetHeight,Math.round(nodes[0].getBoundingClientRect().x),Math.round(nodes[0].getBoundingClientRect().y)],status:document.querySelector('[data-guest-status]').textContent,staff:document.querySelector('[data-staff-status]').textContent,time:document.querySelector('[data-time]').textContent,method:document.querySelector('[data-method=Alipay]').classList.contains('chosen')})''');assert abs(d['p']-t/11)<.025 and d['triggers']==1 and d['same'] and not d['overflow'],d;assert all(x['overflow']<=1 for x in d['panels']), (t,d['panels']);assert d['status']==d['staff'];states.append(d)
   assert states[12]['status']=='ACKNOWLEDGED' and states[15]['status']=='PENDING';assert states[8]['method'] and states[16]['method'];assert states[8]['time']==states[16]['time'];assert states[5]['rect']==states[17]['rect'] and states[0]['rect']==states[-1]['rect'];
   assert pg.locator('[data-jump]').count()==11;pg.locator('[data-jump="6"]').click();pg.wait_for_timeout(130);assert pg.locator('[data-story]').get_attribute('data-scene')=='7'
   if w==1440:
    pg.set_viewport_size({'width':390,'height':844});pg.wait_for_function("ResortStoryV2.engine==='static'");assert pg.evaluate("!ScrollTrigger.getById('resort-story-phase3')");pg.set_viewport_size({'width':1440,'height':900});pg.wait_for_function("ResortStoryV2.engine==='gsap'");pg.evaluate('ResortStoryV2.destroy()');assert pg.evaluate("!ScrollTrigger.getById('resort-story-phase3')");pg.evaluate('ResortStoryV2.boot()');pg.wait_for_function("ResortStoryV2.engine==='gsap'");assert pg.evaluate("ScrollTrigger.getAll().filter(t=>t.vars.id==='resort-story-phase3').length===1")
   return states
  finally:pg.close()
 for w,h in [(1440,900),(1366,768),(1920,1080)]:check(f'Phase 5 GSAP {w}x{h}',lambda w=w,h=h:desktop(w,h))
 def static(w,h,reduce='no-preference'):
  pg=engine_page(html,w,h,reduce)
  try:
   pg.wait_for_function("window.ResortStoryV2?.engine==='static'",timeout=6000);assert pg.locator('.static-story').is_visible();assert pg.locator('.static-story article').count()==11;assert not pg.evaluate('document.documentElement.scrollWidth>innerWidth');assert pg.evaluate('ScrollTrigger.getAll().length')==0;return '11 readable static chapters; no pinned stage'
  finally:pg.close()
 for w,h in [(390,844),(320,640),(844,390)]:check(f'Static {w}x{h}',lambda w=w,h=h:static(w,h))
 check('Reduced motion',lambda:static(1440,900,'reduce'))
 def fallback():
  pg=engine_page(html.replace('<html lang="en"','<html lang="en" data-native-preview'))
  try:
   pg.wait_for_function("ResortStoryV2.engine==='native'");pg.evaluate('ResortStoryV2.jump(.85)');pg.wait_for_timeout(120);assert abs(pg.evaluate('ResortStoryV2.progress')-.85)<.02;pg.evaluate('ResortStoryV2.jump(0)');pg.wait_for_timeout(100);assert pg.evaluate('ResortStoryV2.progress')<.02;return 'native forward and reverse'
  finally:pg.close()
 check('Forced native fallback',fallback)
 def nojs():
  pg=b.new_page(viewport={'width':390,'height':844},java_script_enabled=False);pg.set_content(html)
  try:assert pg.locator('.static-story').is_visible();assert pg.locator('.static-story article').count()==11;return '11 chapters'
  finally:pg.close()
 check('JavaScript disabled',nojs)
 b.close()
result['status']='PASS' if not result['errors'] and all(x['status']=='PASS' for x in result['checks']) else 'FAIL';(out/'legacy-regression.json').write_text(json.dumps(result,indent=2));print(result['status'],len(result['checks']),'checks, JS errors:',result['errors'],flush=True);sys.exit(result['status']!='PASS')
