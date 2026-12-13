#!/usr/bin/env python3
"""Download meme-reference stills and crop to public/products/{id}.jpg."""
from __future__ import annotations

import io
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "products"
SIZE = 800
UA = "AmagoonImageSwarm/1.0 (school project)"

# id -> (meme_query, [urls])
MEME: dict[str, tuple[str, list[str]]] = {
    # --- Priority hero products ---
    "slut-truck-diecast-1-64": (
        "Nettspend slut truck photo (r/Hiphopcirclejerk)",
        ["https://i.redd.it/3au09qkw195e1.jpeg"],
    ),
    "general-grant-smart-thermostat": (
        "What was General Grant doing on the thermostat (Wimpy Kid / TikTok)",
        [
            "https://i.kym-cdn.com/entries/icons/original/000/057/787/Untitled_Design_(13).png",
        ],
    ),
    "jason-duval-two-apple-display-stand": (
        "Jason With Two Apples #2apples GTA 6",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/845/applescover.jpg"],
    ),
    "possessed-amazon-return-pallet": (
        "Amazon return liquidation pallet / mystery box mess",
        [
            "https://i.kym-cdn.com/entries/icons/original/000/057/948/Screenshot_2026-12-10_135237.png",
            "https://upload.wikimedia.org/wikipedia/commons/4/48/Amazon_boxes.jpg",
        ],
    ),
    "pord-thermometer-hot-cold-pord": (
        "Pord third temperature (hot/cold/pord diagram)",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/931/Untitled_Design_(46).png"],
    ),
    # --- Electronics ---
    "sicnorp-emergency-button": (
        "Sicnorp third phone call button",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/935/Untitled_Design_(47).png"],
    ),
    "yanito932-bass-boosted-headphones": (
        "Bass boosted / ear rape meme",
        ["https://i.kym-cdn.com/entries/icons/original/000/001/836/Untitled-4.png"],
    ),
    "talking-john-dog-usb-drive": (
        "Talking John Dog virus permission meme",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/914/talking_johncover.jpg"],
    ),
    "pleccative-number-scientific-calculator": (
        "Pleccative Numbers third type of number",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/901/pleccativenumberscover.jpg"],
    ),
    "frutiger-aero-gaming-mouse": (
        "Frutiger Aero aesthetic",
        ["https://i.kym-cdn.com/entries/icons/original/000/048/397/Untitled_Design_(10).png"],
    ),
    "o-algo-haunted-keychain": (
        "O Algo Keys / Meximutt",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/656/Screenshot_2026-10-21_152120.png"],
    ),
    "odyssey-9-flight-recorder-recovered": (
        "Jupiter Incident 2011 black box (Odyssey 9 lore)",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/806/jupiterincidentcover.jpg"],
    ),
    "o-algo-containment-box": (
        "O Algo / Jupiter Incident containment",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/806/jupiterincidentcover.jpg"],
    ),
    "huss-huss-huss-training-basketball": (
        "Huss Huss Huss Roblox basketball locked in",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/792/husscover.jpg"],
    ),
    "2slimey-side-profile-cardboard-cutout": (
        "2Slimey side profile silhouette photo",
        ["https://i.kym-cdn.com/photos/images/original/003/341/604/996.jpg"],
    ),
    "mini-producer-w-chews-figurine": (
        "W in the chat / W Chews win meme",
        ["https://i.kym-cdn.com/photos/images/original/003/341/604/996.jpg"],
    ),
    "ebk-certified-ball-knowledge-test": (
        "Timothée Chalamet elite ball knowledge (EBK)",
        ["https://i.kym-cdn.com/entries/icons/original/000/054/522/elite_ball_knowledge_cover.jpg"],
    ),
    "chud-fatigue-alarm-clock": (
        "Chud fatigue slang meme",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/855/chudfatiguecover.jpg"],
    ),
    "vice-city-butcher-vhs-tape": (
        "GTA Vice City cover (Vice City Butcher vibe)",
        [
            "https://upload.wikimedia.org/wikipedia/en/c/ce/Grand_Theft_Auto_Vice_City_cover.jpg",
        ],
    ),
    "washington-comment-section-bot": (
        "Washington comment spam meme",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/948/Screenshot_2026-12-10_135237.png"],
    ),
    "stalin-mbapp-campaign-poster": (
        "Dictator Mbappé propaganda edit",
        ["https://i.kym-cdn.com/entries/icons/original/000/056/628/dictatorcover.jpg"],
    ),
    # --- Clothing ---
    "slut-truck-trucker-hat": (
        "Nettspend slut truck",
        ["https://i.redd.it/3au09qkw195e1.jpeg"],
    ),
    "december-3rd-huss-sweater": (
        "December 3rd Huss / Huss Huss Huss",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/792/husscover.jpg"],
    ),
    "ebk-everybody-hoodie": (
        "Elite ball knowledge EBK",
        ["https://i.kym-cdn.com/entries/icons/original/000/054/522/elite_ball_knowledge_cover.jpg"],
    ),
    "pord-temperature-reactive-t-shirt": (
        "Pord third temperature",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/931/Untitled_Design_(46).png"],
    ),
    "sicnorp-third-option-tee": (
        "Sicnorp third call option",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/935/Untitled_Design_(47).png"],
    ),
    "frutiger-aero-yams-jersey": (
        "Frutiger Aero aesthetic / yams meme wave",
        ["https://i.kym-cdn.com/entries/icons/original/000/048/397/Untitled_Design_(10).png"],
    ),
    "extra-cheese-extra-please-apron": (
        "I want a burger hehe extra cheese extra please shamone",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/902/burgerjackson.jpg"],
    ),
    "2slimey-side-profile-balaclava": (
        "2Slimey side profile silhouette",
        ["https://i.kym-cdn.com/photos/images/original/003/341/604/996.jpg"],
    ),
    "odyssey-9-crew-uniform-recovered": (
        "Jupiter Incident 2011 crew",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/806/jupiterincidentcover.jpg"],
    ),
    "its-fucking-over-compression-shirt": (
        "Theo Von nigga it's over meme",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/694/it'sovercover.jpg"],
    ),
    "w-chews-racing-jacket": (
        "W in the chat win (W Chews)",
        ["https://i.kym-cdn.com/entries/icons/original/000/054/522/elite_ball_knowledge_cover.jpg"],
    ),
    "l-nibbles-boxer-shorts": (
        "L + ratio / L in the chat (L Nibbles)",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/694/it'sovercover.jpg"],
    ),
    # --- Mystery ---
    "ebk-elite-ball-knowledge-mystery-box": (
        "Elite ball knowledge EBK",
        ["https://i.kym-cdn.com/entries/icons/original/000/054/522/elite_ball_knowledge_cover.jpg"],
    ),
    "underground-rotation-starter-pack": (
        "Huss locked in / underground rotation hustle meme",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/792/husscover.jpg"],
    ),
    "third-option-mystery-box": (
        "Sicnorp third option",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/935/Untitled_Design_(47).png"],
    ),
    "w-chews-or-l-nibbles-50-50": (
        "W vs L chat slang split",
        [
            "https://i.kym-cdn.com/entries/icons/original/000/054/522/elite_ball_knowledge_cover.jpg",
            "https://i.kym-cdn.com/entries/icons/original/000/057/694/it'sovercover.jpg",
        ],
    ),
    "unclaimed-odyssey-9-luggage": (
        "Jupiter Incident unclaimed luggage lore",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/806/jupiterincidentcover.jpg"],
    ),
    "vice-city-evidence-box": (
        "GTA Vice City",
        [
            "https://upload.wikimedia.org/wikipedia/en/c/ce/Grand_Theft_Auto_Vice_City_cover.jpg",
        ],
    ),
    "pleccative-number-blind-bag": (
        "Pleccative Numbers",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/901/pleccativenumberscover.jpg"],
    ),
    "slut-truck-glovebox-contents": (
        "Slut truck Nettspend",
        ["https://i.redd.it/3au09qkw195e1.jpeg"],
    ),
    "frutiger-aero-lost-media-bundle": (
        "Frutiger Aero lost media nostalgia",
        ["https://i.kym-cdn.com/entries/icons/original/000/048/397/Untitled_Design_(10).png"],
    ),
    "sicnorp-unmarked-package": (
        "Sicnorp unmarked third option",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/935/Untitled_Design_(47).png"],
    ),
    "irredeemable-purchase-bundle": (
        "Theo Von it's over / irredeemable doom",
        ["https://i.kym-cdn.com/entries/icons/original/000/057/694/it'sovercover.jpg"],
    ),
}

# Fix possessed pallet — use amazon boxes not washington; override query image list
MEME["possessed-amazon-return-pallet"] = (
    "Amazon return liquidation warehouse boxes (mystery pallet vibe)",
    [
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&w=1200&q=80",
    ],
)
MEME["vice-city-butcher-vhs-tape"] = (
    "VHS cassette (Vice City Butcher VHS)",
    [
        "https://upload.wikimedia.org/wikipedia/commons/a/a5/2023_Kaseta_VHS%2C_magnetofonowa_i_minikaseta.jpg",
    ],
)
MEME["vice-city-evidence-box"] = (
    "GTA Vice City (evidence / Vice City bundle)",
    ["https://cdn.cloudflare.steamstatic.com/steam/apps/12110/header.jpg"],
)
MEME["washington-comment-section-bot"] = (
    "George Washington iPhone / Washington comment spam",
    ["https://i.imgur.com/vSnWSQZ.jpg"],
)

# Fix mini producer — use elite ball W energy
MEME["mini-producer-w-chews-figurine"] = (
    "Elite ball knowledge / W Chews win energy",
    ["https://i.kym-cdn.com/entries/icons/original/000/054/522/elite_ball_knowledge_cover.jpg"],
)

# Fix l-nibbles — distinct L energy: chud fatigue "L" vibe uses it's over as loss doom
MEME["l-nibbles-boxer-shorts"] = (
    "L in the chat loss meme",
    ["https://i.kym-cdn.com/entries/icons/original/000/057/855/chudfatiguecover.jpg"],
)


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


def main() -> int:
    results: list[dict[str, str]] = []
    failures: list[dict[str, str]] = []
    for pid, (query, urls) in MEME.items():
        dest = OUT / f"{pid}.jpg"
        ok = False
        last_err = ""
        for url in urls:
            try:
                raw = download(url)
                if len(raw) < 1500:
                    last_err = f"{url}: too small"
                    continue
                save_square(raw, dest)
                results.append(
                    {"id": pid, "query": query, "path": f"public/products/{pid}.jpg"}
                )
                print(f"OK {pid}")
                ok = True
                break
            except (urllib.error.HTTPError, urllib.error.URLError, OSError, Image.UnidentifiedImageError) as e:
                last_err = f"{url}: {e}"
        if not ok:
            failures.append({"id": pid, "query": query, "error": last_err})
            print(f"FAIL {pid}: {last_err}", file=sys.stderr)
    print(json.dumps({"ok": len(results), "fail": len(failures)}, indent=2))
    report_path = ROOT / "scripts" / "meme_image_report.json"
    report_path.write_text(
        json.dumps({"success": results, "failures": failures}, indent=2), encoding="utf-8"
    )
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())