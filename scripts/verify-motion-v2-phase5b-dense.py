from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, sys
root=Path(__file__).resolve().parent.parent
html=Path(sys.argv[1]).read_text()
with sync_playwright() as p:
 opts={'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage']}
 exe=os.getenv('CHROMIUM_PATH');
 if exe:opts['executable_path']=exe
 elif Path('/usr/bin/chromium').exists():opts['executable_path']='/usr/bin/chromium'
 b=p.chromium.launch(**opts);results=[]
 for w,h in [(1440,900),(1366,768),(1920,1080)]:
  pg=b.new_page(viewport={'width':w,'height':h});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_content(html);pg.wait_for_function("ResortStoryV2.engine==='gsap'");pg.evaluate('document.fonts.ready');
  d=pg.evaluate('''async()=>{const q=s=>document.querySelector(s);const jump=t=>ResortStoryV2.jump(t/11);const issues=[];let count=0;for(let i=0;i<=220;i++){const t=i/20;jump(t);await new Promise(requestAnimationFrame);count++;if(document.documentElement.scrollWidth>innerWidth)issues.push([t,'page overflow']);for(const e of document.querySelectorAll('.next-panel,.account-panel,.search-panel'))if(+e.style.opacity>.97&&e.scrollHeight>e.clientHeight+2)issues.push([t,e.className,e.scrollHeight-e.clientHeight]);}const rect=()=>{const r=q('[data-method-indicator]').getBoundingClientRect();return [r.x,r.y]};jump(8.07);await new Promise(requestAnimationFrame);const a=rect();jump(8.17);await new Promise(requestAnimationFrame);const b=rect();jump(8.07);await new Promise(requestAnimationFrame);const c=rect();jump(10.72);await new Promise(requestAnimationFrame);const split=q('[data-end-copy] h2').querySelectorAll('.end-word').length;const fonts=[...document.fonts].map(f=>({family:f.family,status:f.status}));jump(9.95);await new Promise(requestAnimationFrame);const flow=[...document.querySelectorAll('[data-flow-path]')].map(e=>+e.style.strokeDashoffset);return {count,issues,flip:{a,b,c},split,fonts,flow}}''')
  d.update(width=w,height=h,errors=errors);results.append(d);print(w,h,'issues',d['issues'][:20],'flip',d['flip'],'split',d['split'],'flow',d['flow'],flush=True);pg.close()
 for reduce in ['no-preference','reduce']:
  pg=b.new_page(viewport={'width':390,'height':844},reduced_motion=reduce);pg.set_content(html);pg.wait_for_timeout(700);d=pg.evaluate('''()=>({engine:ResortStoryV2.engine,entered:document.querySelectorAll('[data-mobile-entered]').length,articles:document.querySelectorAll('.static-story article').length})''');d.update(reduced=reduce);print(d);results.append(d);pg.close()
 b.close()
(root/'docs/motion-v2/phase5b/dense-checks.json').write_text(json.dumps(results,indent=2))

assert all(not d['issues'] and not d['errors'] and abs(d['flip']['a'][1]-d['flip']['b'][1])>40 and abs(d['flip']['a'][1]-d['flip']['c'][1])<1 and d['split']==4 and d['flow']==[0,0,0] for d in results[:3])
assert results[3]['articles']==11 and results[3]['entered']>0 and results[4]['entered']==0
