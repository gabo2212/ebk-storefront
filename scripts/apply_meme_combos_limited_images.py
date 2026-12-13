#!/usr/bin/env python3
"""Meme-reference images for Combos / Chaos + Limited / Collector's Edition SKUs."""
from __future__ import annotations

import io
import json
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "products"
SIZE = 800
UA = "AmagoonImageSwarm/1.0 (school project)"
WIKI_CACHE: dict[str, str] = {}

# Reusable stills (Know Your Meme, reference photos)
KYM = {
    "slut_truck": "https://i.redd.it/3au09qkw195e1.jpeg",
    "huss": "https://i.kym-cdn.com/entries/icons/original/000/057/792/husscover.jpg",
    "its_over": "https://i.kym-cdn.com/entries/icons/original/000/057/694/it'sovercover.jpg",
    "dictator": "https://i.kym-cdn.com/entries/icons/original/000/056/628/dictatorcover.jpg",
    "shamone_burger": "https://i.kym-cdn.com/entries/icons/original/000/057/902/burgerjackson.jpg",
    "sicnorp": "https://i.kym-cdn.com/entries/icons/original/000/057/935/Untitled_Design_(47).png",
    "pord": "https://i.kym-cdn.com/entries/icons/original/000/057/931/Untitled_Design_(46).png",
    "pleccative": "https://i.kym-cdn.com/entries/icons/original/000/057/901/pleccativenumberscover.jpg",
    "jupiter": "https://i.kym-cdn.com/entries/icons/original/000/057/806/jupiterincidentcover.jpg",
    "frutiger": "https://i.kym-cdn.com/entries/icons/original/000/048/397/Untitled_Design_(10).png",
    "elite_ball": "https://i.kym-cdn.com/entries/icons/original/000/054/522/elite_ball_knowledge_cover.jpg",
    "chud": "https://i.kym-cdn.com/entries/icons/original/000/057/855/chudfatiguecover.jpg",
    "talking_john": "https://i.kym-cdn.com/entries/icons/original/000/057/914/talking_johncover.jpg",
    "bass_boost": "https://i.kym-cdn.com/entries/icons/original/000/001/836/Untitled-4.png",
    "grant_thermo": "https://i.kym-cdn.com/entries/icons/original/000/057/787/Untitled_Design_(13).png",
    "oreo_mad": "https://i.kym-cdn.com/entries/icons/original/000/057/948/Screenshot_2026-12-10_135237.png",
    "2slimey": "https://i.kym-cdn.com/photos/images/original/003/341/604/996.jpg",
    "gta_apples": "https://i.kym-cdn.com/entries/icons/original/000/057/845/applescover.jpg",
    "o_algo": "https://i.kym-cdn.com/entries/icons/original/000/057/656/Screenshot_2026-10-21_152120.png",
}

# id -> (meme_query, [url | WIKI:file | COMPOSITE:kind])
MEME: dict[str, tuple[str, list[str]]] = {
    # --- Combos / Chaos ---
    "full-possession-pack-chester-hot-fries-slut-truck-fountain-drink": (
        "Chester Hot Fries possessed + Nettspend slut truck drink",
        ["COMPOSITE:possession_slut_truck"],
    ),
    "vice-city-irredeemable-bundle": (
        "GTA Vice City + irredeemable / it's over doom",
        ["COMPOSITE:vice_irredeemable"],
    ),
    "dictator-red-cup-combo": (
        "Dictator Mbappé propaganda + Playboi Carti red cup era",
        ["COMPOSITE:dictator_red_cup"],
    ),
    "locked-in-huss-pack": (
        "Huss Huss Huss locked in December 3rd + nuggets meal",
        ["COMPOSITE:huss_nuggets"],
    ),
    "third-option-special-pord-drink-sicnorp-tenders-chester-fries": (
        "Sicnorp third option + Pord temperature + Chester fries",
        ["COMPOSITE:third_option_special"],
    ),
    "shamone-extra-cheese-extra-please-meal": (
        "Extra cheese extra please shamone burger meme",
        [KYM["shamone_burger"]],
    ),
    "w-chews-l-nibbles-meal": (
        "W Chews win vs L Nibbles loss (chat slang split)",
        ["COMPOSITE:w_l_meal"],
    ),
    "blow-your-shit-smoove-off-special": (
        "Blow your shit smoove off fiber / move smooth meme energy",
        [KYM["chud"], KYM["its_over"]],
    ),
    "jupiter-incident-last-supper": (
        "Jupiter Incident 2011 × Last Supper meme tableau",
        ["COMPOSITE:jupiter_last_supper"],
    ),
    "frutiger-aero-yams-aquarium-water": (
        "Frutiger Aero aesthetic + yams lost-media wave",
        ["COMPOSITE:frutiger_yams_aqua"],
    ),
    "lucia-will-appreciate-this-combo": (
        "Jason With Two Apples / GTA VI Lucia groceries meme",
        [KYM["gta_apples"]],
    ),
    "nxo-double-cup-bundle": (
        "NXO / purple double-cup lean rap aesthetic",
        ["WIKI:Purple drank.jpg", KYM["its_over"]],
    ),
    "general-grant-pord-temperature-meal": (
        "General Grant thermostat + Pord third temperature meal",
        ["COMPOSITE:grant_pord_meal"],
    ),
    "keis-number-of-nuggets": (
        "Pleccative Numbers / Kei's number of nuggets meme math",
        [KYM["pleccative"]],
    ),
    "i-got-so-mad-i-ordered-everything": (
        "I got so mad · toothpaste Oreo rage order everything",
        ["COMPOSITE:mad_everything"],
    ),
    "slut-truck-special": (
        "Nettspend slut truck era meal",
        [KYM["slut_truck"]],
    ),
    "ebk-stockton-family-meal": (
        "EBK elite ball knowledge Stockton family spread",
        [KYM["elite_ball"]],
    ),
    # --- Limited / Collector's Edition ---
    "nettspend-slut-truck-signature-cup": (
        "Nettspend holding a drink / slut truck era signature cup",
        ["WIKI:Nettspend performance.png", KYM["slut_truck"]],
    ),
    "carti-all-red-cup": (
        "Playboi Carti ALL RED single cover / all-red cup",
        ['WIKI:"All_Red"_by_Playboi_Carti.jpg', "WIKI:Playboi Carti, Clout Festival 2024 05 (cropped).jpg"],
    ),
    "theo-von-its-fucking-over-meal": (
        "Theo Von nigga it's fucking over meme meal",
        [KYM["its_over"], "WIKI:Theo Von Comedian (cropped).jpg"],
    ),
    "december-3rd-huss-meal": (
        "December 3rd Huss locked in meal",
        [KYM["huss"]],
    ),
    "pleccative-number-mystery-box": (
        "Pleccative Numbers third type of number mystery box",
        [KYM["pleccative"]],
    ),
    "mini-producer-certified-w-chews": (
        "Mini Producer W / elite ball certified chews",
        [KYM["elite_ball"]],
    ),
    "yanito932-808-distortion-special": (
        "Yanito932 bass-boosted distorted 808 producer meme",
        [KYM["bass_boost"]],
    ),
    "fortnite-pirate-shop-token-1-in-137-600": (
        "Fortnite Item Shop 1-in-137,600 pirate/rare token joke",
        ["COMPOSITE:fortnite_rare"],
    ),
    "november-2026-polar-bear-collectors-edition": (
        "Polar bear on expired chips collector meme",
        ["COMPOSITE:polar_chips"],
    ),
    "odyssey-9-recovered-black-box-lunch": (
        "Jupiter Incident Odyssey 9 recovered black box",
        [KYM["jupiter"]],
    ),
    "case-baker-survivor-meal-last-one-left": (
        "Survivor MRE last-one-left meal (Case Baker bit)",
        [
            "https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/MRE_package.jpg/1280px-MRE_package.jpg",
            KYM["jupiter"],
        ],
    ),
    "talking-john-dog-virus-edition": (
        "Talking John Dog virus possessed edition",
        [KYM["talking_john"]],
    ),
    "trian-exclusive-breakfast-box": (
        "Trian breakfast sandwich lore · morning box",
        ["WIKI:Bacon,_egg,_and_cheese_breakfast_sandwich.jpg", KYM["sicnorp"]],
    ),
    "chester-hot-fries-unpossessed-edition": (
        "Chester Cheetah Hot Fries (exorcised / unpossessed bag)",
        ["WIKI:Cheetos.jpg", "WIKI:Cheetos_logo.png"],
    ),
    "sicnorp-third-option-mystery-box": (
        "Sicnorp third option mystery box",
        [KYM["sicnorp"]],
    ),
}


def wiki_thumb(filename: str, width: int = 1280) -> str | None:
    if filename in WIKI_CACHE:
        return WIKI_CACHE[filename]
    title = filename if filename.startswith("File:") else f"File:{filename}"
    q = urllib.parse.urlencode(
        {
            "action": "query",
            "titles": title,
            "prop": "imageinfo",
            "iiprop": "url|mime",
            "iiurlwidth": str(width),
            "format": "json",
        }
    )
    req = urllib.request.Request(
        f"https://commons.wikimedia.org/w/api.php?{q}", headers={"User-Agent": UA}
    )
    with urllib.request.urlopen(req, timeout=45) as r:
        data = json.load(r)
    time.sleep(1.2)
    pages = data.get("query", {}).get("pages", {})
    for p in pages.values():
        if "missing" in p:
            return None
        ii = (p.get("imageinfo") or [{}])[0]
        mime = ii.get("mime", "")
        if mime == "image/svg+xml":
            url = ii.get("thumburl")
        else:
            url = ii.get("thumburl") or ii.get("url")
        if url:
            WIKI_CACHE[filename] = url.split("?")[0]
            return WIKI_CACHE[filename]
    return None


def download(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=90) as resp:
        return resp.read()


def save_square(raw: bytes, dest: Path) -> None:
    img = Image.open(io.BytesIO(raw))
    img = ImageOps.exif_transpose(img)
    if img.mode in ("RGBA", "P"):
        img = img.convert("RGB")
    elif img.mode != "RGB":
        img = img.convert("RGB")
    w, h = img.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    img = img.crop((left, top, left + side, top + side))
    img = img.resize((SIZE, SIZE), Image.Resampling.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.save(dest, "JPEG", quality=88, optimize=True)


def local_img(token: str, tmp_dir: Path, tag: str) -> Path | None:
    """Download URL/WIKI/COMPOSITE leaf to a temp file for ImageMagick."""
    dest = tmp_dir / f"{tag}.img"
    if dest.exists() and dest.stat().st_size > 1500:
        return dest
    raw: bytes | None
    if token.startswith("WIKI:"):
        url = wiki_thumb(token[5:])
        raw = download(url) if url else None
    elif token.startswith("http"):
        raw = download(token)
    else:
        return Path(token) if Path(token).is_file() else None
    if not raw or len(raw) < 500:
        return None
    dest.write_bytes(raw)
    return dest


def magick_square_sources(sources: list[str], tmp_dir: Path, dest_tmp: Path) -> bytes | None:
    dest_tmp.parent.mkdir(parents=True, exist_ok=True)
    locals: list[Path] = []
    for i, src in enumerate(sources[:2]):
        p = local_img(src, tmp_dir, f"piece_{dest_tmp.stem}_{i}")
        if not p:
            return None
        locals.append(p)
    cmd = ["magick", str(locals[0]), str(locals[1]), "+append", "-resize", f"{SIZE}x{SIZE}!", str(dest_tmp)]
    try:
        subprocess.run(cmd, check=True, capture_output=True)
        data = dest_tmp.read_bytes()
        return data if len(data) > 1500 else None
    except subprocess.CalledProcessError:
        return None


def resolve_token(token: str, tmp_dir: Path) -> bytes | None:
    if token.startswith("WIKI:"):
        url = wiki_thumb(token[5:])
        return download(url) if url else None
    if token.startswith("COMPOSITE:"):
        return render_composite(token[10:], tmp_dir)
    if token.startswith("http"):
        return download(token)
    return None


def render_composite(kind: str, tmp_dir: Path) -> bytes | None:
    tmp = tmp_dir / f"_c_{kind}.jpg"
    nug = "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Chicken_nuggets.jpg/1280px-Chicken_nuggets.jpg"
    if kind == "possession_slut_truck":
        out = magick_square_sources(["WIKI:Cheetos.jpg", KYM["slut_truck"]], tmp_dir, tmp)
        return out or download(KYM["slut_truck"])
    if kind == "vice_irredeemable":
        vice = "https://cdn.cloudflare.steamstatic.com/steam/apps/12110/header.jpg"
        return magick_square_sources([vice, KYM["its_over"]], tmp_dir, tmp)
    if kind == "dictator_red_cup":
        out = magick_square_sources(
            [KYM["dictator"], "WIKI:Playboi Carti, Clout Festival 2024 05 (cropped).jpg"],
            tmp_dir,
            tmp,
        )
        return out or download(KYM["dictator"])
    if kind == "huss_nuggets":
        return magick_square_sources([KYM["huss"], nug], tmp_dir, tmp) or download(KYM["huss"])
    if kind == "third_option_special":
        out = magick_square_sources([KYM["sicnorp"], KYM["pord"]], tmp_dir, tmp)
        return out or magick_square_sources([KYM["sicnorp"], KYM["shamone_burger"]], tmp_dir, tmp)
    if kind == "w_l_meal":
        return magick_square_sources([KYM["elite_ball"], KYM["chud"]], tmp_dir, tmp)
    if kind == "jupiter_last_supper":
        supper = "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Leonardo_da_Vinci_-_The_Last_Supper_high_res.jpg/1280px-Leonardo_da_Vinci_-_The_Last_Supper_high_res.jpg"
        return magick_square_sources([KYM["jupiter"], supper], tmp_dir, tmp)
    if kind == "frutiger_yams_aqua":
        yam = "https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Sweet_potatoes.jpg/800px-Sweet_potatoes.jpg"
        return magick_square_sources([KYM["frutiger"], yam], tmp_dir, tmp)
    if kind == "grant_pord_meal":
        return magick_square_sources([KYM["grant_thermo"], KYM["pord"]], tmp_dir, tmp)
    if kind == "mad_everything":
        out = magick_square_sources(
            ["WIKI:Stack of two oreo cookies.jpg", "WIKI:Toothpasteonbrush.jpg"], tmp_dir, tmp
        )
        if out:
            return out
        try:
            return download(KYM["oreo_mad"])
        except urllib.error.HTTPError:
            return magick_square_sources([KYM["its_over"], KYM["chud"]], tmp_dir, tmp)
    if kind == "fortnite_rare":
        fn = "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Fortnite_logo.svg/1280px-Fortnite_logo.svg.png"
        coin = "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Gold_coin_icon.svg/512px-Gold_coin_icon.svg.png"
        return magick_square_sources([fn, coin], tmp_dir, tmp) or download(coin)
    if kind == "polar_chips":
        bear = "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Polar_bear_%28Ursus_maritimus%29.jpg/1280px-Polar_bear_%28Ursus_maritimus%29.jpg"
        chips = "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Potato_chips.jpg/1280px-Potato_chips.jpg"
        return magick_square_sources([bear, chips], tmp_dir, tmp) or download(bear)
    return None


def process_one(pid: str, query: str, sources: list[str], tmp_dir: Path) -> tuple[bool, str]:
    dest = OUT / f"{pid}.jpg"
    last_err = ""
    for src in sources:
        try:
            raw = resolve_token(src, tmp_dir)
            if not raw or len(raw) < 1500:
                last_err = f"{src}: empty/small"
                continue
            save_square(raw, dest)
            return True, last_err
        except (urllib.error.HTTPError, urllib.error.URLError, OSError, Image.UnidentifiedImageError) as e:
            last_err = f"{src}: {e}"
    return False, last_err


def main() -> int:
    tmp_dir = OUT / "_tmp_combos_limited"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    results: list[dict[str, str]] = []
    failures: list[dict[str, str]] = []
    for pid, (query, sources) in MEME.items():
        ok, err = process_one(pid, query, sources, tmp_dir)
        if ok:
            results.append({"id": pid, "query": query, "path": f"public/products/{pid}.jpg"})
            print(f"OK {pid}")
        else:
            failures.append({"id": pid, "query": query, "error": err})
            print(f"FAIL {pid}: {err}", file=sys.stderr)
    report = ROOT / "scripts" / "meme_combos_limited_report.json"
    report.write_text(json.dumps({"success": results, "failures": failures}, indent=2), encoding="utf-8")
    print(json.dumps({"ok": len(results), "fail": len(failures)}, indent=2))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())