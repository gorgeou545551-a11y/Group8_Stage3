from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os
r=Path(__file__).resolve().parent.parent;out=r/'docs/motion-v2/phase6';out.mkdir(exist_ok=True)
html=Path(sys.argv[1] if len(sys.argv)>1 else r/'delivery/Phase6_Preview.html').read_text(encoding='utf-8');results=[];errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage'])
 def new(w=1440,h=900,reduce='no-preference',js=True):
  pg=b.new_page(viewport={'width':w,'height':h},reduced_motion=reduce,java_script_enabled=js);pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_content(html,wait_until='load');return pg
 def check(name,fn):
  try: v=fn();results.append({'name':name,'status':'PASS','details':v}); print('PASS',name,v,flush=True)
  except Exception as e: results.append({'name':name,'status':'FAIL','details':str(e)});print('FAIL',name,str(e),flush=True)
 def autoplay():
  pg=new();pg.wait_for_function('ResortAutoplay.running');pg.wait_for_timeout(550);y=pg.evaluate('scrollY');assert y>30,y;pg.mouse.wheel(0,300);pg.wait_for_timeout(250);assert not pg.evaluate('ResortAutoplay.running');y2=pg.evaluate('scrollY');pg.wait_for_timeout(450);assert abs(pg.evaluate('scrollY')-y2)<3;pg.locator('.stage-nav [data-autoplay-toggle]').click();pg.wait_for_timeout(300);assert pg.evaluate('ResortAutoplay.running');pg.mouse.wheel(0,-200);pg.wait_for_timeout(150);assert not pg.evaluate('ResortAutoplay.running');pg.locator('.stage-nav [data-autoplay-toggle]').click();pg.keyboard.press('PageDown');assert not pg.evaluate('ResortAutoplay.running');pg.close();return {'autoFirstScroll':y,'wheelDownUpAndKey':'paused'}
 check('desktop autoplay and user takeover',autoplay)
 def footer(w,h):
  pg=new(w,h);pg.evaluate('ResortAutoplay.stop();document.querySelector(".guest-voices").scrollIntoView({block:"center"})');pg.mouse.move(0,0);pg.wait_for_timeout(400);pg.evaluate('document.fonts.ready');d=pg.evaluate('''()=>{let a=document.querySelector('.review-track'), b=document.querySelector('.review-group'), c=document.querySelector('.review-duplicate'), x=document.querySelector('.review-card'), t=document.querySelector('.finish-copy h2');return {overflow:document.documentElement.scrollWidth-innerWidth,groups:[b.offsetWidth,c.offsetWidth],track:a.offsetWidth,animation:getComputedStyle(a).animationPlayState,mask:getComputedStyle(document.querySelector('.review-window')).maskImage,cardH:x.offsetHeight,titleH:t.offsetHeight,cardOverflow:[...document.querySelectorAll('.review-card')].some(e=>e.scrollHeight>e.clientHeight+1),label:document.querySelector('.voices-heading').innerText}}''');assert d['overflow']<=1 and d['groups'][0]==d['groups'][1] and abs(d['track']-sum(d['groups']))<=1 and 'gradient' in d['mask'] and not d['cardOverflow'],d;assert d['animation']=='running',d
  transform=pg.locator('.review-track').evaluate('e=>getComputedStyle(e).transform');pg.wait_for_timeout(350);assert transform!=pg.locator('.review-track').evaluate('e=>getComputedStyle(e).transform');
  # Force near seam and verify one full group shift equals repeat width.
  seam=pg.evaluate('''()=>{const e=document.querySelector('.review-track'),a=e.getAnimations()[0];a.pause();a.currentTime=0;const x0=new DOMMatrix(getComputedStyle(e).transform).m41;a.currentTime=63999;const x1=new DOMMatrix(getComputedStyle(e).transform).m41;return [x0,x1,document.querySelector('.review-group').offsetWidth]}''');assert abs(seam[1]+seam[2])<2,seam;pg.evaluate('document.querySelector(".review-track").getAnimations()[0].play()');pg.locator('[data-review-toggle]').click();assert pg.locator('.guest-voices').evaluate('e=>e.classList.contains("is-paused")');pg.locator('[data-review-toggle]').click();pg.mouse.move(0,0);pg.locator('[data-review-toggle]').blur();pg.wait_for_timeout(100);pg.screenshot(path=str(out/f'footer-{w}.png'));pg.close();return d
 for w,h in [(1440,900),(1920,1080),(1366,768),(390,844),(320,640)]:check(f'footer {w}x{h}',lambda w=w,h=h:footer(w,h))
 def reduced():
  pg=new(reduce='reduce');pg.wait_for_timeout(1600);assert not pg.evaluate('ResortAutoplay.running');assert pg.evaluate('scrollY')==0;pg.evaluate('document.getElementById("finish").scrollIntoView()');assert not pg.locator('[data-review-toggle]').is_visible();assert pg.locator('.review-duplicate').evaluate('e=>getComputedStyle(e).display')=='none';assert pg.locator('.review-window').evaluate('e=>e.scrollWidth>e.clientWidth');pg.close();return 'autoplay off; static scrollable review list'
 check('reduced motion',reduced)
 def nojs():
  pg=new(390,844,js=False);assert pg.locator('.static-story article').count()==11;assert pg.locator('.review-group:not(.review-duplicate) .review-card').count()==8;assert not pg.locator('.review-duplicate').is_visible();pg.close();return '11 chapters and 8 original cards'
 check('disabled JavaScript',nojs)
 def complete():
  pg=new();pg.wait_for_function('ResortAutoplay.running');pg.evaluate('ResortAutoplay.stop();window.scrollTo(0,document.documentElement.scrollHeight-innerHeight-80);ResortAutoplay.play()');pg.wait_for_function('!ResortAutoplay.running',timeout=5000);assert abs(pg.evaluate('scrollY-(document.documentElement.scrollHeight-innerHeight)'))<3;pg.locator('[data-replay]').click();pg.wait_for_timeout(300);assert pg.evaluate('ResortAutoplay.running && scrollY<500');pg.close();return 'auto stops at bottom; replay restarts'
 check('completion and replay',complete)
 b.close()
(out/'phase6-browser-results.json').write_text(json.dumps({'checks':results,'pageErrors':errors},indent=2));print('ERRORS',errors);sys.exit(bool(errors) or any(x['status']=='FAIL' for x in results))
