'''Offline template projection QA, not a Spring/Thymeleaf runtime test. Requires Playwright, Chromium and local Bootstrap 5.3 CSS.''' 
from pathlib import Path
import re, json, argparse, mimetypes, base64
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser(); p.add_argument('--bootstrap',required=True); p.add_argument('--chromium',default='/usr/bin/chromium'); args=p.parse_args()
root=Path(__file__).resolve().parents[1]; res=root/'src/main/resources'; t=res/'templates'; assets=res/'META-INF/resources'; out=root/'docs/motion-v2/phase4a';out.mkdir(parents=True,exist_ok=True)
layout=(t/'layout.html').read_text(); home=(t/'home.html').read_text()
head=re.search(r'<head[^>]*>.*?</head>',layout,re.S).group(); header=re.search(r'<header[^>]*>.*?</header>',layout,re.S).group(); footer=re.search(r'<footer[^>]*>.*?</footer>',layout,re.S).group()
header=re.sub(r'<a[^>]*th:if="\$\{viewer != null[^\"]*"[^>]*>.*?</a>','',header,flags=re.S);header=re.sub(r'<form th:if="\$\{viewer != null\}".*?</form>','',header,flags=re.S)
html=re.sub(r'<head[^>]*>.*?</head>',lambda _:head,home,flags=re.S);html=re.sub(r'<header[^>]*>.*?</header>',lambda _:header,html,flags=re.S);html=re.sub(r'<footer[^>]*>.*?</footer>',lambda _:footer,html,flags=re.S)
html=re.sub(r'th:(href|src|action)="@\{([^}]+)\}"',r'\1="\2"',html);html=re.sub(r'\s+th:[\w-]+="[^"]*"','',html)
bootstrap=Path(args.bootstrap).read_bytes(); results=[]
def data_uri(path):
 f=assets/path.lstrip('/');return 'data:'+ (mimetypes.guess_type(str(f))[0] or 'application/octet-stream')+';base64,'+base64.b64encode(f.read_bytes()).decode()
def inline_css(m):
 path=m.group(1); css=bootstrap.decode() if '/bootstrap/' in path else ((res/'static/style.css') if path=='/style.css' else assets/path.lstrip('/')).read_text();css=re.sub(r'url\("?(/webjars/[^)" ]+)"?\)',lambda m:'url("'+data_uri(m.group(1))+'")',css);return '<style>'+css+'</style>'
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',inline_css,html)
html=re.sub(r'<img([^>]+)src="(/webjars/[^"]+)"',lambda m:'<img'+m.group(1)+'src="'+data_uri(m.group(2))+'"',html)
html=re.sub(r'<script defer src="([^"]+)"></script>',lambda m:'<script>document.addEventListener("DOMContentLoaded",()=>{'+(assets/m.group(1).lstrip('/')).read_text()+'});</script>',html)
# set_content does not establish an HTTP origin; real business destinations are not exercised.
(out/'home-preview.html').write_text(html)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=args.chromium,args=['--no-sandbox'])
 for w,h in [(1920,1080),(1440,900),(1366,768),(390,844),(320,640)]:
  page=b.new_page(viewport={'width':w,'height':h});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html,wait_until='load');page.evaluate('document.fonts.ready');page.evaluate("Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))");page.wait_for_timeout(1200)
  assert page.locator('header').evaluate("el=>el.classList.contains('nav-enhanced')")
  assert not page.locator('header').evaluate("el=>el.classList.contains('is-solid')")
  page.screenshot(path=str(out/f'{w}x{h}-hero.png'))
  if w<741:
   page.locator('.resort-menu').click();assert page.locator('#resort-links').is_visible();page.screenshot(path=str(out/f'{w}x{h}-menu.png'));page.keyboard.press('Escape');assert not page.locator('#resort-links').is_visible()
  page.evaluate('window.scrollTo({top:document.querySelector("#availability").offsetTop-100,behavior:"instant"})');page.wait_for_timeout(450);assert page.locator('header').evaluate("el=>el.classList.contains('is-solid')")
  page.screenshot(path=str(out/f'{w}x{h}-search.png'))
  assert page.locator('input[name=checkIn]').input_value();assert page.locator('input[name=checkOut]').input_value()>page.locator('input[name=checkIn]').input_value()
  page.locator('[data-room-type=DELUXE]').scroll_into_view_if_needed();page.wait_for_timeout(750);page.locator('[data-room-type=DELUXE]').click();assert page.locator('#home-type').input_value()=='DELUXE'
  assert page.locator('form[data-home-search]').get_attribute('action')=='/rooms'
  for y in range(0,page.evaluate('document.documentElement.scrollHeight'),max(200,h//2)):
   page.evaluate('(y)=>window.scrollTo({top:y,behavior:"instant"})',y);page.wait_for_timeout(60)
  page.wait_for_timeout(750);page.evaluate('window.scrollTo({top:0,behavior:"instant"})');page.wait_for_timeout(350);page.screenshot(path=str(out/f'{w}x{h}-full.png'),full_page=True)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(w,h,'overflow');assert not errors,errors
  assert page.locator('.home-experience-band a').get_attribute('href').endswith('/story-full.html')
  results.append({'viewport':[w,h],'passed':True,'errors':errors,'checks':'images, nav, search fields, room selection, experience href, overflow'});page.close()
 page=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce');page.set_content(html,wait_until='load');assert page.locator('.hero-photo').evaluate("el=>getComputedStyle(el).animationName")=='none';assert page.locator('h1').is_visible();results.append({'reduced_motion':True});page.close()
 page=b.new_page(viewport={'width':320,'height':640},java_script_enabled=False);page.set_content(html,wait_until='load');assert page.locator('#resort-links').is_visible();assert page.locator('form[data-home-search]').is_visible();results.append({'no_js':True});page.close()
 b.close()
(out/'browser-results.json').write_text(json.dumps(results,indent=2));print(json.dumps(results,indent=2))
