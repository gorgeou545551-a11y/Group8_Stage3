"""Export independent Phase 2 HTML; optional GSAP when official local vendor is installed."""
from pathlib import Path
import base64, sys, re
root=Path(__file__).resolve().parent.parent
v=root/'src/main/resources/META-INF/resources/webjars/group8-resort/motion-v2'
use_gsap='--gsap' in sys.argv
s=(v/'story.html').read_text()
if not use_gsap:s=s.replace('<html lang="en">','<html lang="en" data-native-preview>')
# Standalone uses system fonts. Original project retains its licensed local fonts.
css=re.sub(r'@font-face\{[^}]*\}', '', (v/'story.css').read_text())
s=s.replace('<link rel="stylesheet" href="story.css">','<style>'+css+'</style>')
s=s.replace('<script defer src="motion-v2.js"></script><script defer src="story.js"></script>','')
js=''
if use_gsap:
 for name in ['gsap','ScrollTrigger','Flip','SplitText']:
  js+=(v/'vendor'/f'{name}.min.js').read_text()+'\n;\n'
js+=(v/'motion-v2.js').read_text()+'\n'+(v/'story.js').read_text()
s=s.replace('</body>','<script>'+js.replace('</script','<\\/script')+'</script></body>')
for name in ['hero.webp','standard.webp','deluxe.webp','family.webp']:
 s=s.replace('../'+name,'data:image/webp;base64,'+base64.b64encode((v.parent/name).read_bytes()).decode())
s=s.replace('href="/rooms">Search real rooms ↗','href="#finish" aria-disabled="true" onclick="return false">Real booking available in full project')
out=next((x for x in sys.argv[1:] if x!='--gsap'),str(root/'phase2-preview.html'))
Path(out).write_text(s)
