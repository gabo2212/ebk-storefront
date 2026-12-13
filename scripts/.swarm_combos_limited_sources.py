#!/usr/bin/env python3
"""One-shot: download combo/limited product images. Not part of app runtime."""
import io
import json
import sys
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "products"
SIZE = 800
UA = "AmagoonImageSwarm/1.0 (educational storefront demo)"

# Wikimedia / Unsplash / Pexels direct URLs (license-friendly stock)
SOURCES: dict[str, list[str]] = {
    # --- COMBOS ---
    "full-possession-pack": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Cardboard_box.jpg/1280px-Cardboard_box.jpg",
        "https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?w=1200&q=80",
    ],
    "vice-city-irredeemable-bundle": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Miami_skyline_at_night.jpg/1280px-Miami_skyline_at_night.jpg",
        "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1200&q=80",
    ],
    "dictator-red-cup-combo": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Plastic_cups.jpg/1280px-Plastic_cups.jpg",
        "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&q=80",
    ],
    "locked-in-huss-pack": [
        "https://images.unsplash.com/photo-1562967914-608f82629710?w=1200&q=80",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Chicken_nuggets.jpg/1280px-Chicken_nuggets.jpg",
    ],
    "third-option-special": [
        "https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "https://images.pexels.com/photos/376464/pexels-photo-376464.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    "shamone-extra-cheese-meal": [
        "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200&q=80",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Cheeseburger.jpg/1280px-Cheeseburger.jpg",
    ],
    "w-chews-l-nibbles-meal": [
        "https://images.pexels.com/photos/1893556/pexels-photo-1893556.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "https://images.pexels.com/photos/1624485/pexels-photo-1624485.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    "blow-your-shit-smoove-off-special": [
        "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200&q=80",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Salad_platter.jpg/1280px-Salad_platter.jpg",
    ],
    "jupiter-incident-last-supper": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Leonardo_da_Vinci_-_The_Last_Supper_high_res.jpg/1280px-Leonardo_da_Vinci_-_The_Last_Supper_high_res.jpg",
        "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80",
    ],
    "frutiger-aero-yams-aquarium": [
        "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=1200&q=80",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Sweet_potatoes.jpg/1280px-Sweet_potatoes.jpg",
    ],
    "lucia-appreciate-combo": [
        "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&q=80",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Grocery_store_in_Rome.jpg/1280px-Grocery_store_in_Rome.jpg",
    ],
    "nxo-double-cup-bundle": [
        "https://images.unsplash.com/photo-1617791160505-6f00504e3519?w=1200&q=80",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Plastic_cups.jpg/1280px-Plastic_cups.jpg",
    ],
    "general-grant-pord-meal": [
        "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=1200&q=80",
        "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&q=80",
    ],
    "keis-number-of-nuggets": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Chicken_nuggets.jpg/1280px-Chicken_nuggets.jpg",
        "https://images.unsplash.com/photo-1562967914-608f82629710?w=1200&q=80",
    ],
    "i-got-so-mad-ordered-everything": [
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&q=80",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Amazon_Prime_packages.jpg/1280px-Amazon_Prime_packages.jpg",
    ],
    "slut-truck-special": [
        "https://images.unsplash.com/photo-1565123409695-7b5ef63a2efb?w=1200&q=80",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Food_truck%2C_Portland%2C_Oregon.jpg/1280px-Food_truck%2C_Portland%2C_Oregon.jpg",
    ],
    "ebk-stockton-family-meal": [
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80",
        "https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&q=80",
    ],
    # --- LIMITED ---
    "nettspend-slut-truck-signature-cup": [
        "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=1200&q=80",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Plastic_cups.jpg/1280px-Plastic_cups.jpg",
    ],
    "carti-all-red-cup": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Plastic_cups.jpg/1280px-Plastic_cups.jpg",
        "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&q=80",
    ],
    "theo-von-its-fucking-over-meal": [
        "https://images.pexels.com/photos/1640774/pexels-photo-1640774.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "https://images.pexels.com/photos/7932261/pexels-photo-7932261.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    "december-3rd-huss-meal": [
        "https://images.pexels.com/photos/2097090/pexels-photo-2097090.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "https://images.pexels.com/photos/21014/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=1200",
    ],
    "pleccative-number-mystery-box": [
        "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=1200&q=80",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Cardboard_box.jpg/1280px-Cardboard_box.jpg",
    ],
    "mini-producer-certified-w-chews": [
        "https://images.pexels.com/photos/699953/pexels-photo-699953.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "https://images.pexels.com/photos/1893556/pexels-photo-1893556.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    "yanito932-808-distortion-special": [
        "https://images.pexels.com/photos/115740/pexels-photo-115740.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "https://images.pexels.com/photos/1386109/pexels-photo-1386109.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    "fortnite-pirate-shop-token": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Gold_coin_icon.svg/512px-Gold_coin_icon.svg.png",
        "https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=1200&q=80",
    ],
    "november-2026-polar-bear-ce": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Polar_bear_%28Ursus_maritimus%29.jpg/1280px-Polar_bear_%28Ursus_maritimus%29.jpg",
        "https://images.unsplash.com/photo-1589656966895-2f33e7653819?w=1200&q=80",
    ],
    "odyssey-9-black-box-lunch": [
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&q=80",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Cardboard_box.jpg/1280px-Cardboard_box.jpg",
    ],
    "case-baker-survivor-meal": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/MRE_package.jpg/1280px-MRE_package.jpg",
        "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=1200&q=80",
    ],
    "talking-john-dog-virus-edition": [
        "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=1200&q=80",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/USB_flash_drive.jpg/1280px-USB_flash_drive.jpg",
    ],
    "trian-exclusive-breakfast-box": [
        "https://images.pexels.com/photos/4050388/pexels-photo-4050388.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "https://images.pexels.com/photos/376464/pexels-photo-376464.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    "chester-hot-fries-unpossessed": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Potato_chips.jpg/1280px-Potato_chips.jpg",
        "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=1200&q=80",
    ],
    "sicnorp-third-option-mystery-box": [
        "https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?w=1200&q=80",
        "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=1200&q=80",
    ],
}


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read()


def square_jpg(data: bytes) -> bytes:
    img = Image.open(io.BytesIO(data))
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
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=88, optimize=True)
    return buf.getvalue()


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    written: list[str] = []
    failures: list[dict[str, str]] = []

    for pid, urls in SOURCES.items():
        dest = OUT / f"{pid}.jpg"
        last_err = ""
        ok = False
        for url in urls:
            try:
                jpg = square_jpg(fetch(url))
                dest.write_bytes(jpg)
                written.append(str(dest.relative_to(ROOT)))
                ok = True
                break
            except Exception as e:
                last_err = f"{url}: {e}"
        if not ok:
            failures.append({"id": pid, "error": last_err})

    print(json.dumps({"written": written, "failures": failures}, indent=2))
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())