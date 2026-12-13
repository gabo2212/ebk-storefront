import json, re, unicodedata, csv
from pathlib import Path
R=Path(__file__).parent
sources={
'slut-truck':('Nettspend SLUTTRUCK blue van','https://x.com/nettcentral/status/1965582506394354156','https://pbs.twimg.com/media/G0cm3eMakAAJg4J.jpg','specific visual found'),
'chester':('Chester Hot Fries possession meme original Reel','https://cerealizatepricmx.com/products/chester-fries-flamin-hot','https://cerealizatepricmx.com/cdn/shop/products/image_bd517bd6-02dd-4d30-9492-b34a60810af7_828x.jpg?v=1580692071','packaging only; possession meme unresolved'),
'jason':('Jason Duval two apples GTA VI original video gakidx','https://knowyourmeme.com/memes/jason-with-two-apples-2apples','','meme documented; select actual video frame'),
'2slimey':('2Slimey side profile photo Yahdel Aran microphone','https://knowyourmeme.com/photos/3341604-2slimey-side-profile','','specific photo page found'),
'yams':('Frutiger Aero yams to your right CallMeCarson','https://knowyourmeme.com/photos/3340656-frutiger-aero-yams','','specific photo page found'),
'w-chews':('Mini Producer Jay Thomas Manuel W Chews L Nibbles','https://knowyourmeme.com/memes/w-chews-l-nibbles','','meme documented; select reaction frames'),
'huss':('Huss Huss Huss in this town everybody goes out partying except me basketball original','https://knowyourmeme.com/memes/huss-huss-huss-in-this-town-everybody-goes-out-partying-except-me','','meme documented; select basketball frame'),
'pord':('slinkybox X original green pord hot cold diagram','https://gagbase.com/memes/pord-inclusive-thermometer/','','specific diagram page found; verify original'),
'sicnorp':('6M0TI X November 27 2026 sicnorp third option call original','https://memestand.com/meme/sicnorp/','','meme documented; select original screenshot'),
'pleccative':('pleccative numbers original third option sign X','https://pleccativenumbers.top/','','reference lead; verify original notation'),
 'trian':('trian day night green third time original X','https://vorpish.com/learn/third-option-memes','','meme documented; select exact diagram'),
'grant':('what was general grant doing on the thermostat Rodrick Rules scene','https://knowyourmeme.com/memes/what-was-general-grant-doing-on-the-thermostat','','meme documented; select film frame'),
'yanito':('Yanito932 distorted producer 808s meme','https://knowyourmeme.com/memes/people/yanito932','','creator documented; select original visual'),
'smoove':('Theo Von blow your shit smoove off meme fiber plate','https://knowyourmeme.com/photos/3349698-smoove-off-ai-song-blow-your-shit-smooth-off-theo-von-memes','','specific meme photo page found; fiber plate needs separate confirmation'),
'jupiter':('Jupiter Incident 2011 Odyssey 9 Case Baker meme','https://knowyourmeme.com/memes/jupiter-incident-2011','','meme documented; project-specific lore/design still needs local project files'),
'o-algo':('O Algo alien keys original meme','https://knowyourmeme.com/memes/o-algo-keys','','meme documented; select key image'),
'polar-bear':('Remember November 2026 polar bear original','https://knowyourmeme.com/memes/remember-november-2026-is-coming','','meme documented; select original bear image'),
'mbappe':('Dictator Mbappe Stalin face swap meme','https://knowyourmeme.com/memes/dictator-mbappe','','meme documented; select Stalin-specific variant'),
'pirate':('Fortnite pirate shop token coin original game screenshot','https://knowyourmeme.com/photos/3342284-fortnite-pirate-shop-token-pirate-coin','','specific photo page found; verify coin crop'),
}
queries={'extra-cheese':'extra cheese extra please burger shamone original Instagram Reels meme','butcher':'Vice City Butcher Special irredeemable meme original GTA reels','ebk':'EBK everybody Stockton elite ball knowledge meme original reference','carti':'Playboi Carti red cup ALL RED meme original','lucia':'Lucia will appreciate these groceries GTA VI meme original','tempura':'about to lose my tempura shrimp meme original','john-dog':'Talking John Dog meme original December 2026','chud':'chud fatigue meme original Instagram Reels','code-rot':'code rot yams meme original','mad':'I got so mad toothpaste Oreos meme original','nickeh':'NickEh30 family friendly butcher meme original','osamason':'OsamaSon Gucci Man Nocturnal meme original','theo':"Theo Von it's fucking over meme original reaction",'early-life':'early life crisis lean meme original','washington':'Washington comment spam meme December 2026 original','shamone':'shamone extra cheese extra please meme original','nxo':'NXO double cup underground meme original','huss-dec3':'December 3rd Huss sweater basketball meme original'}
for key,q in queries.items(): sources[key]=(q,'','','unverified; research required')
refs={k:{'reference_id':k,'search_query':v[0],'source_page':v[1] or None,'direct_image_url':v[2] or None,'source_status':v[3],'license_status':'not cleared; check before public use'} for k,v in sources.items()}
items=[]; category=''
for l in (R/'catalog.txt').read_text().splitlines():
 if l.startswith('['): category=l[1:-1]; continue
 name,keys,method,direction=l.split('|'); keys=keys.split(',')
 slug=re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFKD',name).encode('ascii','ignore').decode().lower().replace("'",'')).strip('-')
 items.append(dict(product_name=name,category=category,filename=slug+'.webp',target_path='products/'+slug+'.webp',reference_ids=keys,method=method,art_direction=direction,status='missing_final_image',review_required=True))
assert len(items)==126 and len({x['filename'] for x in items})==126
assert all(k in refs for x in items for k in x['reference_ids'])
(R/'image-manifest.json').write_text(json.dumps({'note':'No final image files included. Source links are leads, not rights clearance.','products':items,'references':refs},ensure_ascii=False,indent=2))
with (R/'image-manifest.csv').open('w',newline='',encoding='utf-8-sig') as f:
 w=csv.DictWriter(f,fieldnames=['product_name','category','filename','target_path','reference_ids','method','art_direction','status','review_required']);w.writeheader();w.writerows([{**x,'reference_ids':';'.join(x['reference_ids'])} for x in items])
print(len(items),len(refs),sum(bool(x['source_page']) for x in refs.values()))
