'''Static fixture projection of business templates; not Thymeleaf execution. No live data or submissions.''' 
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import argparse,re,json,base64,mimetypes,datetime
p=argparse.ArgumentParser();p.add_argument('--bootstrap',required=True);p.add_argument('--chromium',default='/usr/bin/chromium');a=p.parse_args()
r=Path(__file__).resolve().parents[1]; res=r/'src/main/resources'; t=res/'templates'; assets=res/'META-INF/resources'; out=r/'docs/motion-v2/phase5b/business';out.mkdir(parents=True,exist_ok=True)
layout=BeautifulSoup((t/'layout.html').read_text(),'html.parser'); head=str(layout.head); header=layout.header; footer=layout.footer
for e in header.select('[th\\:if]'):
 if 'viewer != null' in e['th:if']: e.decompose()
def uri(path):
 f=assets/path.lstrip('/');return 'data:'+ (mimetypes.guess_type(str(f))[0] or 'application/octet-stream')+';base64,'+base64.b64encode(f.read_bytes()).decode()
def css(path):
 s=Path(a.bootstrap).read_text() if '/bootstrap/' in path else ((res/'static/style.css') if path=='/style.css' else assets/path.lstrip('/')).read_text();return re.sub(r'url\([\'"]?(/webjars/[^)\'" ]+)[\'"]?\)',lambda m:'url("'+uri(m.group(1))+'")',s)
styles=''.join('<style>'+css(e['th:href'][2:-1])+'</style>' for e in layout.head.select('link[th\\:href]'))
js=''.join('<script>document.addEventListener("DOMContentLoaded",()=>{'+(assets/e['th:src'][3:-1]).read_text()+'});</script>' for e in layout.head.select('script'))
fixture={'room.number()':'201','room.facilities()':'King bed, balcony, Wi-Fi','room.capacity()':'2','room.nightlyRate()':'420.00','booking.id()':'201','booking.roomNumber()':'201','booking.quotedTotal()':'840.00','booking.guestName()':'Alex Morgan','booking.contactEmail()':'alex@example.test','booking.guestCount()':'2','request.text()':'Quiet room, if available','request.status()':'ACKNOWLEDGED','details.availability()':'AVAILABLE','fee.toPlainString()':'99.00','membership.startDate()':'2027-01-01','room.id()':'201','room.number()':'201','filter.bookingId()':'','filter.customer()':'','filter.date()':'','form.guestName()':'Alex Morgan','form.contactEmail()':'alex@example.test','form.guestCount()':'2'}
def value(expr,tag):
 if 'checkIn()' in expr and 'checkOut()' in expr:return '2027-01-15 to 2027-01-17'
 if 'checkIn' in expr:return '2027-01-15'
 if 'checkOut' in expr:return '2027-01-17'
 if 'holdUntil' in expr:return (datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(minutes=9)).isoformat()
 if 'booking.roomNumber()' in expr and 'capitalize' in expr:return '201 · Deluxe'
 if 'roomTypes' in expr or 'capitalize' in expr:return 'Deluxe'
 if 'request.status()' in expr:return 'ACKNOWLEDGED'
 if 'status()' in expr:return 'CONFIRMED' if 'booking' in expr else 'AVAILABLE'
 if 'rooms.size' in expr:return '1 room'
 if 'searched ?' in expr:return 'Rooms available for your stay'
 if 'membership.active() ?' in expr:return 'Membership inactive'
 if 'receipt' in expr:return 'Booking #201 · CNY 840.00 · Alipay' if 'amount' in expr else 'Paid at (UTC) 2027-01-01'
 if 'size()' in expr:return '1 record'
 for k,v in fixture.items():
  if k in expr:return ('CNY '+v if 'CNY' in expr else 'Room '+v if "'Room '" in expr else v)
 if tag.name=='option':return 'AVAILABLE'
 return tag.get_text(strip=True) or 'Example'
def project(name):
 s=BeautifulSoup((t/(name+'.html')).read_text(),'html.parser');s.head.replace_with(BeautifulSoup('<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+styles+'</head>','html.parser').head)
 for e in list(s.select('[th\\:replace]')):
  x=e['th:replace']; frag=header if 'siteHeader' in x else footer if 'siteFooter' in x else layout.select_one('.staff-sidebar') if 'staffNav' in x else layout.select_one('[th\\:fragment="methods"]') if 'methods' in x else None
  if frag:e.replace_with(BeautifulSoup(str(frag),'html.parser').find())
  else:e.decompose()
 for e in list(s.select('[th\\:if],[th\\:unless]')):
  if e.parent is None:continue
  x=e.get('th:if',e.get('th:unless','')); hide= any(k in x for k in ['param.','rooms.isEmpty()','bookings.isEmpty()','requests.isEmpty()','request == null','!details.payable()','membership.active()','receipt != null','details.payable()'])
  if e.has_attr('th:unless'):hide=False
  if 'rooms.isEmpty()' in x:hide='!' not in x
  if 'rooms != null' in x and 'isEmpty' not in x:hide=False
  if 'details.payable()' in x:hide=name=='booking-details' or '!' in x
  if 'receipt != null' in x:hide=False
  if 'membership.active()' in x and e.has_attr('th:unless'):hide=False
  if hide:e.decompose()
 for e in s.find_all(True):
  if e.has_attr('th:text'):e.string=value(e['th:text'],e)
  if e.has_attr('th:value'):e['value']=value(e['th:value'],e)
  if e.has_attr('th:src'):
   x=e['th:src'];path='/webjars/group8-resort/deluxe.webp' if '{file}' in x else x[2:-1];e['src']=uri(path)
  for k in ['href','action']:
   if e.has_attr('th:'+k):e[k]=e['th:'+k][2:-1]
  if e.has_attr('th:attr') and 'data-hold-until' in e['th:attr']:e['data-hold-until']=value('holdUntil',e)
  if e.has_attr('th:attr') and 'data-status' in e['th:attr']:e['data-status']='CONFIRMED' if name in ['booking-details','history','staff-bookings'] else 'AVAILABLE'
  for k in list(e.attrs):
   if k.startswith('th:'):del e[k]
  if e.name=='form':e['onsubmit']='return false'
 s.body.insert(0,BeautifulSoup('<div style="background:#efe5cd;color:#183a2e;text-align:center;font:12px sans-serif;padding:6px">OFFLINE FIXTURE · Example data only · No real booking</div>','html.parser').div)
 s.body.append(BeautifulSoup(js,'html.parser'))
 return str(s)
names=['login','register','rooms','room-details','book','payment','booking-details','membership','customer','history','staff','staff-rooms','staff-bookings','staff-requests','staff-room-form','problem']
results=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox'])
 for name in names:
  html=project(name)
  for w,h in [(1440,900),(390,844),(320,640)]:
   page=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html,wait_until='load');page.evaluate('document.fonts.ready');page.evaluate("Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))");overflow=page.evaluate('document.documentElement.scrollWidth-innerWidth');checks={'page':name,'viewport':[w,h],'overflow':overflow,'errors':errors,'main':page.locator('main').is_visible()};checks['passed']=overflow<=1 and not errors and checks['main'];results.append(checks)
   if w!=320:page.screenshot(path=str(out/f'{name}-{w}.png'),full_page=True)
   page.close()
 b.close()
(out/'browser-results.json').write_text(json.dumps(results,indent=2));print('passed',sum(x['passed'] for x in results),'/',len(results));print([x for x in results if not x['passed']])
