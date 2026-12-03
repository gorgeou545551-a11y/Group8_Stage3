"""Create self-contained native-mode preview, without distributing extra font files."""
from pathlib import Path
import base64,sys
root=Path(__file__).resolve().parent.parent
r=root/'src/main/resources/META-INF/resources/webjars/group8-resort/motion-v2'
s=(r/'lab.html').read_text().replace('<html lang="en">','<html lang="en" data-native-preview>')
css=(r/'motion-v2.css').read_text();css=css[css.index(':root'):];s=s.replace('<link rel="stylesheet" href="motion-v2.css">','<style>'+css+'</style>');s=s.replace('<script defer src="motion-v2.js"></script><script defer src="lab.js"></script>','');s=s.replace('</body>','<script>'+ (r/'motion-v2.js').read_text()+'\n'+(r/'lab.js').read_text()+'</script></body>')
for n in ['hero.webp','deluxe.webp']:
 s=s.replace('../'+n,'data:image/webp;base64,'+base64.b64encode((r.parent/n).read_bytes()).decode())
Path(sys.argv[1] if len(sys.argv)>1 else root/'motion-v2-preview.html').write_text(s)
