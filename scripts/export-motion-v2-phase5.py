"""Export complete independent Phase 5 story with bundled GSAP; --native for fallback."""
from pathlib import Path
import base64, sys, re
root=Path(__file__).resolve().parent.parent
v=root/'src/main/resources/META-INF/resources/webjars/group8-resort/motion-v2'
s=(v/'story-full.html').read_text()
if '--native' in sys.argv:s=s.replace('<html lang="en">','<html lang="en" data-native-preview>')
css=(v/'story.css').read_text()+'\n'+(v/'story-full.css').read_text()
for font in (v.parent/'fonts').glob('*.woff2'):
 css=css.replace('../fonts/'+font.name,'data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode())
s=s.replace('<link rel="stylesheet" href="story.css"><link rel="stylesheet" href="story-full.css">','<style>'+css+'</style>')
s=s.replace('<script defer src="motion-v2.js"></script><script defer src="story-full.js"></script>','')
js=''
if '--native' not in sys.argv:
 for name in ['gsap','ScrollTrigger','Flip','SplitText']:js+=(v/'vendor'/f'{name}.min.js').read_text()+'\n;\n'
js+=(v/'motion-v2.js').read_text()+'\n'+(v/'story-full.js').read_text()
s=s.replace('</body>','<script>'+js.replace('</script','<\\/script')+'</script></body>')
for name in ['hero.webp','standard.webp','deluxe.webp','family.webp','facilities.webp']:
 s=s.replace('../'+name,'data:image/webp;base64,'+base64.b64encode((v.parent/name).read_bytes()).decode())
s=s.replace('<a class="primary" data-real href="/rooms">Search real rooms ↗</a>','<span class="primary" aria-disabled="true">Real booking available in full project</span>')
s=s.replace('<a class="finish-home" href="/home">Explore the resort website ↗</a>','<span class="finish-home">Full website available in the deployed project</span>')
out=next((x for x in sys.argv[1:] if x!='--native'),str(root/'phase5-preview.html'))
Path(out).write_text(s,encoding='utf-8')
