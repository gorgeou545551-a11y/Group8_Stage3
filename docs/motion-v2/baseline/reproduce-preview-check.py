from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path('/mnt/data/motion_v2_phase0/Group8_Stage3_Motion_V2/docs/motion-v2/baseline'); root.mkdir(parents=True,exist_ok=True)
res=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1440,900),(1366,768),(390,844)]:
  for name in ['Home','Experience']:
   page=b.new_page(viewport={'width':w,'height':h}); errors=[]; page.on('pageerror',lambda e: errors.append(str(e)))
   page.set_content(Path(f'/mnt/data/Group8_{name}_V1.html').read_text(),wait_until='load');page.wait_for_timeout(650)
   d=page.evaluate('''() => ({title: document.title,overflow: Math.max(0,document.documentElement.scrollWidth-innerWidth),sections:document.querySelectorAll('main > section').length,sticky:document.querySelectorAll('.story-enhanced').length,brokenLoadedImages:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).length})''')
   d.update(page=name,viewport=f'{w}x{h}',errors=errors); page.screenshot(path=str(root/f'{name.lower()}-{w}x{h}.png'))
   if name=='Experience' and w==1440:
    seq=page.evaluate('''async () => {let out=[];for(const t of document.querySelectorAll('[data-story]')){let a=[];const start=t.getBoundingClientRect().top+scrollY;const n=t.querySelectorAll('[data-scene]').length;const range=t.offsetHeight-t.querySelector('.exp-stage').offsetHeight;for(let i=0;i<n;i++){window.scrollTo({top:start-70+(i+.2)*range/n,behavior:'instant'});await new Promise(r=>setTimeout(r,180));a.push(t.querySelector('[data-story-count]').textContent)}window.scrollTo({top:start-70,behavior:'instant'});await new Promise(r=>setTimeout(r,180));out.push({forward:a,reverse:t.querySelector('[data-story-count]').textContent})}return out}''');d['story']=seq
   res.append(d);page.close()
 page=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce');page.set_content(Path('/mnt/data/Group8_Experience_V1.html').read_text(),wait_until='load');page.wait_for_timeout(400);res.append({'page':'Experience reduced motion','sticky':page.locator('.story-enhanced').count(),'scenes':page.locator('[data-scene]').count(),'visibleScenes':page.evaluate("[...document.querySelectorAll('[data-scene]')].filter(x=>getComputedStyle(x).visibility!=='hidden' && getComputedStyle(x).display!=='none' && Number(getComputedStyle(x).opacity)>0).length")});page.close();b.close()
(root/'browser-baseline.json').write_text(json.dumps(res,indent=2,ensure_ascii=False));print(json.dumps(res,ensure_ascii=False))
