import json, hashlib
from pathlib import Path
from PIL import Image
r=Path(__file__).parent; m=json.loads((r/'image-manifest.json').read_text()); seen={}; bad=[]
for p in m['products']:
 f=r/p['target_path']
 if not f.is_file(): bad.append((p['filename'],'missing')); continue
 try:
  with Image.open(f) as im:
   im.load(); assert im.format=='WEBP' and im.width==im.height and im.width>=512,'Expected square WebP >=512 px'
  h=hashlib.sha256(f.read_bytes()).hexdigest()
  if h in seen: bad.append((p['filename'],'duplicate of '+seen[h]))
  seen[h]=p['filename']
 except Exception as e: bad.append((p['filename'],str(e)))
print(f'{len(m["products"])} catalog items; {len(bad)} missing or flagged')
for f,issue in bad: print(f'{f}: {issue}')
raise SystemExit(bool(bad))
