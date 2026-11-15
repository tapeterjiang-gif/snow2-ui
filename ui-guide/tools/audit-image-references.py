from pathlib import Path
import json,re,sys
ROOT=Path(__file__).resolve().parents[2]
EXT={'.png','.svg','.jpg','.jpeg','.webp','.gif','.avif','.heic'}
TEXT={'.html','.css','.js','.cjs','.mjs','.json','.md','.txt','.svg','.h','.py','.sh'}
images=[p for p in ROOT.rglob('*') if p.is_file() and p.suffix.lower() in EXT]
# Catalogues generated from directory listings are output, not evidence of real usage.
texts=[]
for p in ROOT.rglob('*'):
 if not p.is_file() or p.suffix.lower() not in TEXT or p.name in {'manifest.json','asset-audit-report.json'} or 'asset-audit' in p.name:continue
 try:s=p.read_text()
 except (UnicodeError,OSError):continue
 # Embedded PNG payloads must not become spurious text references.
 s=re.sub(r'data:image/[^;]+;base64,[A-Za-z0-9+/=\s]+','data:image/embedded',s)
 texts.append((p,s))
referenced=[];unused=[]
for image in images:
 rel=image.relative_to(ROOT).as_posix();name=image.name;uses=[]
 for source,text in texts:
  if source==image:continue
  if name in text:
   uses.append(source.relative_to(ROOT).as_posix())
 if image.parent==ROOT/'ui-guide/images' and name in {'indoor.png','outdoor.png','rating.png','units.png','card.png','primary.png','status.png'}:
  uses=[source.relative_to(ROOT).as_posix() for source,text in texts if source!=image and ('images/'+name) in text]
 # Weather art is selected by runtime templates; retaining this namespace is intentional.
 runtime=False
 for parent in ['assets/weather/fill/','assets/weather/sky/']:
  if parent in rel:
   namespace=rel[:rel.index(parent)]+parent
   runtime=any(parent in text and '${' in text for source,text in texts if source.suffix in {'.js','.html'})
 if uses or runtime:referenced.append({'file':rel,'referenceCount':len(uses),'runtimeTemplate':runtime})
 else:unused.append({'file':rel,'bytes':image.stat().st_size})
report={'totalImages':len(images),'referencedImages':len(referenced),'unusedImages':unused,'reclaimedBytes':sum(p['bytes'] for p in unused),'runtimeTemplateNamespaces':['assets/weather/fill/','assets/weather/sky/'],'referenced':referenced}
if '--delete' in sys.argv:
 for item in unused:(ROOT/item['file']).unlink()
 report['deletedImages']=len(unused)
 (ROOT/'ui-guide/asset-audit-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
else:Path('/tmp/snow2-image-cleanup-plan.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
from collections import Counter
print(json.dumps({'total':len(images),'unused':len(unused),'bytes':report['reclaimedBytes'],'groups':dict(Counter(p['file'].split('/')[0] for p in unused))},ensure_ascii=False))
print('\n'.join(p['file'] for p in unused[:25]))
