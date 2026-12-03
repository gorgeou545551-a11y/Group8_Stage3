"""Controlled Chromium comparison; not a hardware-independent FPS guarantee.
Usage: python scripts/verify-motion-v2-phase5c-performance.py BASELINE.html FINAL.html
"""
from pathlib import Path
import json,sys,os,statistics
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]; out=root/'docs/motion-v2/phase5c';out.mkdir(parents=True,exist_ok=True)
htmls=[Path(x).read_text(encoding='utf-8') for x in sys.argv[1:3]]
opts=dict(headless=True,args=['--no-sandbox','--disable-dev-shm-usage']); exe=os.getenv('CHROMIUM_PATH','/usr/bin/chromium');
if Path(exe).exists():opts['executable_path']=exe
js='''async()=>{const q=s=>document.querySelector(s);const api=ResortStoryV2;const frames=[];let mutations=0;const observer=new MutationObserver(records=>mutations+=records.length);observer.observe(q('[data-story]'),{attributes:true,childList:true,characterData:true,subtree:true});const next=()=>new Promise(requestAnimationFrame);let last=await next();for(let i=0;i<=240;i++){const p=i<=120?i/120:(240-i)/120;api.jump(p);const now=await next();frames.push(now-last);last=now;}observer.disconnect();const percentile=(a,p)=>[...a].sort((a,b)=>a-b)[Math.floor((a.length-1)*p)];return {frames:frames.length,elapsed_ms:frames.reduce((a,b)=>a+b,0),median_ms:percentile(frames,.5),p95_ms:percentile(frames,.95),over_33ms:frames.filter(t=>t>33.4).length,mutations}}'''
checks='''async()=>{const api=ResortStoryV2,q=s=>document.querySelector(s),next=()=>new Promise(requestAnimationFrame);const snap=()=>({scene:q('[data-story]').dataset.scene,photo:q('[data-deluxe]').style.transform,clock:q('[data-time]').textContent,request:q('[data-staff-status]').textContent,quote:q('.amount-line strong').textContent});api.jump(.82);await next();const a=snap();let x=17;for(let i=0;i<90;i++){x=(x*16807)%2147483647;api.jump(x/2147483647);if(i%5===0)await next();}api.jump(.82);await next();const b=snap();api.jump(2.45/11);await next();const dates=[...document.querySelectorAll('[data-day]')].map(e=>[e.dataset.day,e.style.getPropertyValue('--date-fill')]);api.jump(0);await next();return {same:JSON.stringify(a)===JSON.stringify(b),a,b,dates,chapter:q('[data-story]').dataset.scene,triggerCount:ScrollTrigger.getAll().length}}'''
with sync_playwright() as p:
 b=p.chromium.launch(**opts); results=[]
 # Alternating order to reduce warm-up bias; isolated page per run.
 for label,index in [('5B',0),('5C',1),('5C',1),('5B',0)]:
  pg=b.new_page(viewport={'width':1440,'height':900});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_content(htmls[index]);pg.wait_for_function("ResortStoryV2.engine==='gsap'");pg.evaluate('document.fonts.ready');pg.wait_for_timeout(1100)
  cdp=pg.context.new_cdp_session(pg);cdp.send('Performance.enable');cdp.send('HeapProfiler.collectGarbage');start={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']};d=pg.evaluate(js);end={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']};d.update(version=label,errors=errors,metrics={k:end[k]-start[k] for k in ['LayoutCount','RecalcStyleCount','LayoutDuration','RecalcStyleDuration','ScriptDuration','TaskDuration']});results.append(d);print(d,flush=True);pg.close()
 pg=b.new_page(viewport={'width':1440,'height':900});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_content(htmls[1]);pg.wait_for_function("ResortStoryV2.engine==='gsap'");pg.evaluate('document.fonts.ready');fast=pg.evaluate(checks)
 cdp=pg.context.new_cdp_session(pg);cdp.send('Performance.enable');heaps=[];nodes=[]
 for i in range(7):
  if i:pg.evaluate('ResortStoryV2.destroy(); ResortStoryV2.boot()');pg.wait_for_function("ResortStoryV2.engine==='gsap'")
  pg.evaluate('ResortStoryV2.jump(.5)');pg.wait_for_timeout(50);cdp.send('HeapProfiler.collectGarbage');metrics={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']};heaps.append(metrics['JSHeapUsedSize']);nodes.append(metrics['Nodes']);assert pg.evaluate('ScrollTrigger.getAll().length')==1
 for name,t in [('opening',0),('search',2.45),('collection',3.455),('hold',6.48),('confirmation',8.86),('service',9.95),('closing',10.72)]:
  pg.evaluate(f'ResortStoryV2.jump({t}/11)');pg.wait_for_timeout(180);pg.screenshot(path=str(out/f'{name}.png'))
 pg.close();b.close()
summary={v:{k:statistics.mean([r[k] for r in results if r['version']==v]) for k in ['median_ms','p95_ms','over_33ms','mutations','elapsed_ms']} for v in ['5B','5C']}
for v in summary:summary[v]['metrics']={k:statistics.mean([r['metrics'][k] for r in results if r['version']==v]) for k in results[0]['metrics']}
report={'environment':'headless Chromium, 1440x900, scroll jumps on requestAnimationFrame, two runs per version; no live backend; shared container','runs':results,'mean':summary,'fast_jump':fast,'heap_after_gc_bytes':heaps,'dom_nodes':nodes,'errors':errors}
(out/'performance.json').write_text(json.dumps(report,indent=2),encoding='utf-8');print(json.dumps(report,indent=2),flush=True)
assert all(not r['errors'] for r in results) and not errors and fast['same'] and fast['triggerCount']==1 and fast['chapter']=='1'
assert fast['dates'][0][1]=='100%' and fast['dates'][1][1]=='100%'
