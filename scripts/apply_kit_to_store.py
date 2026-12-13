#!/usr/bin/env python3
"""Apply meme-store-assets kit → public/products + web/product-image-map.json"""
from __future__ import annotations

import hashlib
import io
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import urljoin
from urllib.request import Request, urlopen

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
KIT = ROOT / "scripts" / "meme-store-assets"
OUT = ROOT / "public" / "products"
MAP_PATH = ROOT / "web" / "product-image-map.json"
REPORT_PATH = ROOT / "scripts" / "kit_apply_report.json"

MANIFEST_JSON = KIT / "image-manifest.json"
if (Path.home() / "Downloads" / "image-manifest.csv").is_file():
    MANIFEST_CSV = Path.home() / "Downloads" / "image-manifest.csv"
else:
    MANIFEST_CSV = KIT / "image-manifest.csv"

# Manifest slug typos vs catalog IDs
CATALOG_ID_ALIASES: dict[str, str] = {
    "stalin-mbappe-dictator-wrap": "stalin-mbapp-dictator-wrap",
    "stalin-mbappe-campaign-poster": "stalin-mbapp-campaign-poster",
}

# KYM / lead URLs for refs the kit marked manual_search (same CDN family as download_references.py)
SUPPLEMENTAL_DIRECT: dict[str, str] = {
    "extra-cheese": "https://i.kym-cdn.com/entries/icons/original/000/057/902/burgerjackson.jpg",
    "butcher": "https://cdn.cloudflare.steamstatic.com/steam/apps/12110/header.jpg",
    "ebk": "https://i.kym-cdn.com/entries/icons/original/000/054/522/elite_ball_knowledge_cover.jpg",
    "carti": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/%22All_Red%22_by_Playboi_Carti.jpg/1280px-%22All_Red%22_by_Playboi_Carti.jpg",
    "theo": "https://i.kym-cdn.com/entries/icons/original/000/057/694/it'sovercover.jpg",
    "john-dog": "https://i.kym-cdn.com/entries/icons/original/000/057/914/talking_johncover.jpg",
    "chud": "https://i.kym-cdn.com/entries/icons/original/000/057/855/chudfatiguecover.jpg",
    "mad": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Stack_of_two_oreo_cookies.jpg/960px-Stack_of_two_oreo_cookies.jpg",
    "yanito": "https://i.kym-cdn.com/entries/icons/original/000/001/836/Untitled-4.png",
    "sicnorp": "https://i.kym-cdn.com/entries/icons/original/000/057/935/Untitled_Design_(47).png",
    "pleccative": "https://i.kym-cdn.com/entries/icons/original/000/057/901/pleccativenumberscover.jpg",
    "grant": "https://i.kym-cdn.com/entries/icons/original/000/057/787/Untitled_Design_(13).png",
    "washington": "https://i.imgur.com/vSnWSQZ.jpg",
    "shamone": "https://i.kym-cdn.com/entries/icons/original/000/057/902/burgerjackson.jpg",
    "osamason": "https://upload.wikimedia.org/wikipedia/commons/4/46/OsamaSon%2C_NY_%28cropped%29.jpg",
    "trian": "https://i.kym-cdn.com/entries/icons/original/000/057/935/Untitled_Design_(47).png",
    "tempura": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Prawn-tempura-box.jpg/1280px-Prawn-tempura-box.jpg",
    "code-rot": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Sweet_potatoes.jpg/1280px-Sweet_potatoes.jpg",
    "nickeh": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Fortnite_logo.svg/1280px-Fortnite_logo.svg.png",
    "early-life": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Cardboard_box.jpg/1280px-Cardboard_box.jpg",
    "nxo": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Red_plastic_cup.jpg/1280px-Red_plastic_cup.jpg",
    "lucia": "https://i.kym-cdn.com/entries/icons/original/000/057/845/applescover.jpg",
    "huss-dec3": "https://i.kym-cdn.com/entries/icons/original/000/057/792/husscover.jpg",
}

UA = "Mozilla/5.0 (compatible; AmagoonKitApply/1.0)"


def catalog_ids() -> set[str]:
    text = (ROOT / "web" / "catalogProducts.ts").read_text(encoding="utf-8")
    return set(re.findall(r'id: "([^"]+)"', text))


def catalog_id_from_filename(filename: str) -> str:
    stem = Path(filename).stem
    return CATALOG_ID_ALIASES.get(stem, stem)


def fetch_bytes(url: str) -> bytes:
    req = Request(url, headers={"User-Agent": UA})
    with urlopen(req, timeout=90) as resp:
        return resp.read()


def save_ref_webp(ref_id: str, data: bytes) -> Path:
    dest = KIT / "references" / f"{ref_id}.webp"
    dest.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(io.BytesIO(data))
    im = ImageOps.exif_transpose(im).convert("RGB")
    im.thumbnail((1600, 1600))
    im.save(dest, "WEBP", quality=90)
    return dest


def ensure_references(manifest: dict) -> list[str]:
  """Download kit references + supplemental leads into references/*.webp"""
  refs_dir = KIT / "references"
  refs_dir.mkdir(parents=True, exist_ok=True)
  enriched: list[str] = []
  for ref_id, meta in manifest.get("references", {}).items():
    out = refs_dir / f"{ref_id}.webp"
    if out.exists() and out.stat().st_size > 2000:
      continue
    url = meta.get("direct_image_url") or SUPPLEMENTAL_DIRECT.get(ref_id)
    if not url:
      continue
    try:
      data = fetch_bytes(url)
      if len(data) < 800:
        continue
      save_ref_webp(ref_id, data)
      enriched.append(ref_id)
    except OSError:
      continue
  return enriched


def pick_reference_file(product: dict, refs_dir: Path) -> tuple[Path | None, str]:
    final = KIT / "products" / product["filename"]
    if final.is_file():
        return final, "kit_final"
    for ref_id in product["reference_ids"]:
        p = refs_dir / f"{ref_id}.webp"
        if p.is_file():
            return p, f"reference:{ref_id}"
    return None, "missing"


def copy_product_image(src: Path, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if src.suffix.lower() == dest.suffix.lower():
        shutil.copy2(src, dest)
        return
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        im.save(dest, "WEBP" if dest.suffix.lower() == ".webp" else "JPEG", quality=90)


def main() -> int:
    if not MANIFEST_JSON.is_file():
        print(f"Missing {MANIFEST_JSON}", file=sys.stderr)
        return 1

    manifest = json.loads(MANIFEST_JSON.read_text(encoding="utf-8"))
    products = manifest["products"]
    ids = catalog_ids()

    # Run kit downloader if venv exists
    venv_py = KIT / ".venv" / "bin" / "python"
    dl = KIT / "download_references.py"
    if venv_py.is_file() and dl.is_file():
        subprocess.run([str(venv_py), str(dl), "--workers", "4"], check=False, cwd=KIT)

    supplemented = ensure_references(manifest)
    refs_dir = KIT / "references"

    image_map: dict[str, str] = {}
    applied: list[dict] = []
    unmatched_kit_files: list[str] = []
    missing_catalog: list[str] = []
    manifest_orphans: list[str] = []

    for p in products:
        cid = catalog_id_from_filename(p["filename"])
        ext = Path(p["filename"]).suffix or ".webp"
        if cid not in ids:
            manifest_orphans.append(p["filename"])
            continue
        src, source_kind = pick_reference_file(p, refs_dir)
        dest = OUT / f"{cid}{ext}"
        if src is None:
            missing_catalog.append(cid)
            continue
        copy_product_image(src, dest)
        rel = f"/products/{cid}{ext}"
        image_map[cid] = rel
        applied.append(
            {
                "catalog_id": cid,
                "source": str(src.relative_to(ROOT)),
                "source_kind": source_kind,
                "dest": str(dest.relative_to(ROOT)),
            }
        )

    # Kit files not mapped
    for f in (KIT / "products").glob("*"):
        if f.is_file() and f.name not in {p["filename"] for p in products}:
            unmatched_kit_files.append(str(f.relative_to(KIT)))

    for f in refs_dir.glob("*.webp"):
        if not any(f.stem in p["reference_ids"] for p in products):
            unmatched_kit_files.append(str(f.relative_to(KIT)))

    catalog_missing = sorted(ids - set(image_map.keys()))

    MAP_PATH.write_text(json.dumps(image_map, indent=2), encoding="utf-8")
    report = {
        "kit_dir": str(KIT.relative_to(ROOT)),
        "manifest_csv": str(MANIFEST_CSV),
        "applied_count": len(applied),
        "supplemented_refs": supplemented,
        "applied": applied,
        "catalog_skus_missing_image": catalog_missing,
        "manifest_rows_without_catalog_match": manifest_orphans,
        "unmatched_kit_files": unmatched_kit_files,
    }
    REPORT_PATH.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps({k: report[k] for k in ("applied_count", "supplemented_refs")}, indent=2))
    print(f"Missing images: {len(catalog_missing)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())