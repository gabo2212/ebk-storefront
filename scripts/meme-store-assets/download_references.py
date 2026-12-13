"""Fetch source candidates on a network-enabled machine, never silently mark them approved."""
import argparse, json, hashlib, io, concurrent.futures
from pathlib import Path
from urllib.parse import urljoin
from html.parser import HTMLParser
import requests
from PIL import Image, ImageOps
R=Path(__file__).parent; M=json.loads((R/'image-manifest.json').read_text()); DEST=R/'references'; DEST.mkdir(exist_ok=True)
class Meta(HTMLParser):
 def __init__(self): super().__init__(); self.urls=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='meta' and a.get('property',a.get('name')) in ('og:image','og:image:secure_url','twitter:image') and a.get('content'): self.urls.append(a['content'])
def request(url):
 with requests.get(url,headers={'User-Agent':'Mozilla/5.0 (compatible; MemeReferenceFetcher/1.0)'},timeout=(10,25),stream=True) as r:
  r.raise_for_status(); out=bytearray()
  for chunk in r.iter_content(65536):
   out.extend(chunk)
   if len(out)>20_000_000: raise ValueError('Response exceeds 20 MB')
  return bytes(out),r.url

def fetch(pair):
 key,r=pair; out=DEST/(key+'.webp'); result={'id':key,'source_page':r['source_page'],'status':'manual_search_required'}
 if out.exists(): return {**result,'status':'cached_candidate','file':str(out.relative_to(R))}
 if not r['direct_image_url'] and not r['source_page']: return result
 try:
  url=r['direct_image_url']
  if not url:
   page,resolved=request(r['source_page']); p=Meta(); p.feed(page.decode('utf-8','replace'))
   if not p.urls: raise ValueError('No image metadata; open source manually')
   url=urljoin(resolved,p.urls[0])
  data,_=request(url); im=Image.open(io.BytesIO(data)); im.load()
  if min(im.size)<100: raise ValueError('Image too small')
  im=ImageOps.exif_transpose(im).convert('RGB'); im.thumbnail((1600,1600)); im.save(out,'WEBP',quality=90)
  return {**result,'status':'candidate_needs_visual_review','file':str(out.relative_to(R)),'image_url':url,'sha256':hashlib.sha256(data).hexdigest()}
 except Exception as e: return {**result,'status':'download_failed','error':str(e)}
if __name__=='__main__':
 p=argparse.ArgumentParser(); p.add_argument('--workers',type=int,default=3); a=p.parse_args()
 with concurrent.futures.ThreadPoolExecutor(max_workers=max(1,min(a.workers,6))) as pool: results=list(pool.map(fetch,M['references'].items()))
 (R/'download-report.json').write_text(json.dumps(results,indent=2)); print('\n'.join(f"{x['id']}: {x['status']}" for x in results))
 print('Review candidates manually before use. No product files were created.')
