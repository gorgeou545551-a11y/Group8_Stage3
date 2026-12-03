"""Browser checks for Phase 5B. Story is self-contained; component fixture is not a server."""
from pathlib import Path
import os,sys,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
a=root/'src/main/resources/META-INF/resources/webjars/group8-resort'
out=root/'docs/motion-v2/phase5b';out.mkdir(parents=True,exist_ok=True)
html=Path(sys.argv[1]).read_text(encoding='utf-8')
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium') if Path('/usr/bin/chromium').exists() or os.getenv('CHROMIUM_PATH') else None,args=['--no-sandbox'])
 for w,h in [(1440,900),(1280,720),(1024,768)]:
  pg=b.new_page(viewport={'width':w,'height':h});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_content(html);pg.wait_for_function("ResortStoryV2.engine!=='static'",timeout=10000);pg.evaluate('document.fonts.ready')
  d=pg.evaluate('''async()=>{const q=s=>document.querySelector(s),jump=async t=>{ResortStoryV2.jump(t/11);await new Promise(requestAnimationFrame)};let issues=[];for(let i=0;i<=110;i++){let t=i/10;await jump(t);if(document.documentElement.scrollWidth>innerWidth)issues.push([t,'page']);for(const e of document.querySelectorAll('.next-panel,.account-panel,.search-panel'))if(+e.style.opacity>.97&&e.scrollHeight>e.clientHeight+2)issues.push([t,e.className,e.scrollHeight-e.clientHeight]);}await jump(6.48);let hold=q('[data-current-chapter]').textContent,words=q('[data-hold-copy] h2').querySelectorAll('.chapter-word').length,halo=q('[data-stage]').style.getPropertyValue('--hold-halo');await jump(0);let back=q('[data-current-chapter]').textContent,hidden=q('[data-hold-copy] .chapter-word').style.opacity;await jump(6.48);return {issues,hold,words,halo,back,hidden}}''')
  d.update(viewport=[w,h],errors=errors);results.append(d);print(d,flush=True)
  if w==1440:
   for n,t in [('collection',3.455),('hold',6.48),('confirm',8.86)]:
    pg.evaluate(f'ResortStoryV2.jump({t}/11)');pg.wait_for_timeout(120);pg.screenshot(path=str(out/f'{n}.png'))
   pg.evaluate('ResortStoryV2.destroy()');assert pg.locator('.chapter-word').count()==0;pg.evaluate('ResortStoryV2.boot()');pg.wait_for_function("ResortStoryV2.engine==='gsap'");assert pg.locator('.chapter-word').count()>0
  pg.close()
 for w,h in [(900,601),(1280,650)]:
  pg=b.new_page(viewport={'width':w,'height':h});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_content(html);pg.wait_for_timeout(300);d=pg.evaluate("()=>({engine:ResortStoryV2.engine,articles:document.querySelectorAll('.static-story article').length,overflow:document.documentElement.scrollWidth-innerWidth})");d.update(viewport=[w,h],errors=errors);results.append(d);print(d,flush=True);pg.close()
 # Component fixture uses actual phase4.css, motion.css, phase4.js, motion.js; no backend.
 css=(a/'motion.css').read_text()+'\n'+(a/'phase4.css').read_text(); js=(a/'phase4.js').read_text()+'\n'+(a/'motion.js').read_text()
 fixture='''<!doctype html><style>'''+css+'''</style><style>body{margin:20px}.membership-benefit{width:340px;min-height:200px}.btn{padding:8px}main{min-height:150vh}</style><body class="resort-home"><main class="membership-page"><aside class="membership-benefit"><p class="member-title">The Retreat Club.</p><p>10% off</p></aside><p class="alert alert-success" role="status">Existing server message</p><form target="sink" action="about:blank"><input required name="example"><button class="btn" type="submit">Submit</button></form><iframe name="sink" hidden></iframe><dialog class="admin-dialog" open><div data-editor-content><p role="status">Loading room form…</p></div></dialog><div class="empty-state">No bookings</div></main><script>'''+js+'''</script>'''
 for reduced in ['no-preference','reduce']:
  pg=b.new_page(viewport={'width':1000,'height':800},reduced_motion=reduced);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_content(fixture);pg.evaluate('document.querySelector("dialog").close()');pg.locator('.membership-benefit').hover(position={'x':280,'y':45});pg.wait_for_timeout(250)
  d=pg.evaluate('''()=>{let q=s=>document.querySelector(s),e=q('.membership-benefit');return {tilt:e.style.getPropertyValue('--tilt-x'),transform:getComputedStyle(e).transform,notice:q('.alert').classList.contains('resort-notice'),noticeRole:q('.alert').getAttribute('role'),progress:getComputedStyle(q('.resort-page-progress')).display,loadingAnimation:getComputedStyle(q('[data-editor-content]>[role=status]'),'::before').animationName}}''')
  pg.locator('input').fill('example');pg.locator('button').click();pg.wait_for_timeout(80);d['submitVisual']=pg.locator('button').evaluate("e=>e.classList.contains('is-submitting')");d['buttonDisabled']=pg.locator('button').is_disabled();pg.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow'))");d['cleared']=not pg.locator('button').evaluate("e=>e.classList.contains('is-submitting')");d.update(reduced=reduced,errors=errors);results.append(d);print(d,flush=True);pg.close()
 b.close()
(out/'phase5b-results.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
assert all(not d['errors'] for d in results)
assert all(d['words']>0 and float(d['halo'])>.9 and d['hold'].startswith('07') and d['back'].startswith('01') for d in results[:3])
assert all(not d['issues'] for d in results[:3])
assert all(d['engine']=='static' and d['articles']==11 and d['overflow']<=1 for d in results[3:5])
assert results[5]['tilt'] and results[6]['transform']=='none' and all(d['notice'] and d['cleared'] and not d['buttonDisabled'] for d in results[5:])
