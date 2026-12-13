#!/usr/bin/env python3
"""Fetch product images for Electronics, Clothing, Mystery categories."""
from __future__ import annotations

import io
import json
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "products"
SIZE = 800
UA = "AmagoonImageSwarm/1.0 (school project; contact: local)"

# id -> list of direct image URLs (first success wins)
SOURCES: dict[str, list[str]] = {
    # --- Electronics (priority first) ---
    "slut-truck-diecast-164": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Hot_wheels_food_truck.jpg/1200px-Hot_wheels_food_truck.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Diecast_toy_food_truck.jpg/1200px-Diecast_toy_food_truck.jpg",
        "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=85",
    ],
    "general-grant-smart-thermostat": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Nest_learning_thermostat_3rd_generation.jpg/1200px-Nest_learning_thermostat_3rd_generation.jpg",
        "https://images.unsplash.com/photo-1558002038-1055907df827?w=1200&q=85",
    ],
    "jason-duval-two-apple-display-stand": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Red_Apples.jpg/1200px-Red_Apples.jpg",
        "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=1200&q=85",
    ],
    "pord-thermometer": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Kitchen_thermometer.jpg/1200px-Kitchen_thermometer.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Digital_meat_thermometer.jpg/1200px-Digital_meat_thermometer.jpg",
        "https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=1200&q=85",
    ],
    "sicnorp-emergency-button": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Emergency_button.jpg/1200px-Emergency_button.jpg",
        "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=1200&q=85",
    ],
    "yanito932-bass-headphones": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Headphones_2.jpg/1200px-Headphones_2.jpg",
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&q=85",
    ],
    "talking-john-dog-usb": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/USB_flash_drive.jpg/1200px-USB_flash_drive.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/USB_flash_drives.jpg/1200px-USB_flash_drives.jpg",
    ],
    "pleccative-scientific-calculator": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/TI-84_Plus_CE.jpg/1200px-TI-84_Plus_CE.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Casio_fx-115ES_plus_2nd_edition.jpg/1200px-Casio_fx-115ES_plus_2nd_edition.jpg",
    ],
    "frutiger-aero-gaming-mouse": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Logitech_G502_LightSpeed.jpg/1200px-Logitech_G502_LightSpeed.jpg",
        "https://images.unsplash.com/photo-1527864554087-5e0661d5c253?w=1200&q=85",
    ],
    "o-algo-haunted-keychain": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Keychain_collection.jpg/1200px-Keychain_collection.jpg",
        "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=1200&q=85",
    ],
    "odyssey-9-flight-recorder": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Flight_Data_Recorder.jpg/1200px-Flight_Data_Recorder.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Cockpit_voice_recorder.jpg/1200px-Cockpit_voice_recorder.jpg",
    ],
    "o-algo-containment-box": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Metal_storage_box.jpg/1200px-Metal_storage_box.jpg",
        "https://images.unsplash.com/photo-1586525198710-8fad8f3e0c0e?w=1200&q=85",
    ],
    "huss-training-basketball": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Basketball.png/1200px-Basketball.png",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Spalding_basketball.jpg/1200px-Spalding_basketball.jpg",
    ],
    "2slimey-cardboard-cutout": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Cardboard_cutout_of_person.jpg/1200px-Cardboard_cutout_of_person.jpg",
        "https://images.unsplash.com/photo-1517263903420-8ea43b41c9bd?w=1200&q=85",
    ],
    "mini-producer-w-chews-figurine": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Action_figure_collection.jpg/1200px-Action_figure_collection.jpg",
        "https://images.unsplash.com/photo-1535295972055-1c762f448112?w=1200&q=85",
    ],
    "ebk-ball-knowledge-test": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Basketball_game.jpg/1200px-Basketball_game.jpg",
        "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=1200&q=85",
    ],
    "chud-fatigue-alarm-clock": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Alarm_clock_red.jpg/1200px-Alarm_clock_red.jpg",
        "https://images.unsplash.com/photo-1509048191080-dc4fbbb162e2?w=1200&q=85",
    ],
    "vice-city-butcher-vhs": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/VHS_tape.jpg/1200px-VHS_tape.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/VHS_cassette.jpg/1200px-VHS_cassette.jpg",
    ],
    "washington-comment-bot": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Chatbot_icon.svg/1200px-Chatbot_icon.svg.png",
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=85",
    ],
    "stalin-mbappe-campaign-poster": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Election_poster.jpg/1200px-Election_poster.jpg",
        "https://images.unsplash.com/photo-1529107386315-e1a2ef48a620?w=1200&q=85",
    ],
    # --- Clothing ---
    "slut-truck-trucker-hat": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Trucker_hat.jpg/1200px-Trucker_hat.jpg",
        "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=1200&q=85",
    ],
    "december-3rd-huss-sweater": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Christmas_sweater.jpg/1200px-Christmas_sweater.jpg",
        "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=1200&q=85",
    ],
    "ebk-everybody-hoodie": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Hoodie.jpg/1200px-Hoodie.jpg",
        "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=1200&q=85",
    ],
    "pord-temp-reactive-tee": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/T-shirt.jpg/1200px-T-shirt.jpg",
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1200&q=85",
    ],
    "sicnorp-third-option-tee": [
        "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=1200&q=85",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Graphic_t-shirt.jpg/1200px-Graphic_t-shirt.jpg",
    ],
    "frutiger-aero-yams-jersey": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Basketball_jersey.jpg/1200px-Basketball_jersey.jpg",
        "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1200&q=85",
    ],
    "extra-cheese-apron": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Kitchen_apron.jpg/1200px-Kitchen_apron.jpg",
        "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&q=85",
    ],
    "2slimey-balaclava": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Balaclava_%28clothing%29.jpg/1200px-Balaclava_%28clothing%29.jpg",
        "https://images.unsplash.com/photo-1606107557195-0f42f4a2d847?w=1200&q=85",
    ],
    "odyssey-9-crew-uniform": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Flight_attendant_uniform.jpg/1200px-Flight_attendant_uniform.jpg",
        "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=1200&q=85",
    ],
    "its-fucking-over-compression-shirt": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Compression_shirt.jpg/1200px-Compression_shirt.jpg",
        "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1200&q=85",
    ],
    "w-chews-racing-jacket": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Racing_jacket.jpg/1200px-Racing_jacket.jpg",
        "https://images.unsplash.com/photo-1551028718-00167b16eac5?w=1200&q=85",
    ],
    "l-nibbles-boxer-shorts": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Boxer_shorts.jpg/1200px-Boxer_shorts.jpg",
        "https://images.unsplash.com/photo-1586495777744-4413f210182a?w=1200&q=85",
    ],
    # --- Mystery boxes ---
    "possessed-amazon-return-pallet": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Amazon_boxes.jpg/1200px-Amazon_boxes.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Cardboard_boxes_stacked.jpg/1200px-Cardboard_boxes_stacked.jpg",
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&q=85",
    ],
    "ebk-elite-mystery-box": [
        "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=1200&q=85",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Gift_box.jpg/1200px-Gift_box.jpg",
    ],
    "underground-rotation-starter": [
        "https://images.unsplash.com/photo-1513885535751-8b9238b08620?w=1200&q=85",
    ],
    "third-option-mystery-box": [
        "https://images.unsplash.com/photo-1607083206869-4c7d324bd76b?w=1200&q=85",
    ],
    "w-chews-or-l-nibbles-50-50": [
        "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=1200&q=85",
    ],
    "unclaimed-odyssey-9-luggage": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Black_suitcase.jpg/1200px-Black_suitcase.jpg",
        "https://images.unsplash.com/photo-1565026052567-02a9cc386d85?w=1200&q=85",
    ],
    "vice-city-evidence-box": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Evidence_box.jpg/1200px-Evidence_box.jpg",
        "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=1200&q=85",
    ],
    "pleccative-blind-bag": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Blind_bag_toys.jpg/1200px-Blind_bag_toys.jpg",
        "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=1200&q=85",
    ],
    "slut-truck-glovebox": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Car_glove_compartment.jpg/1200px-Car_glove_compartment.jpg",
        "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&q=85",
    ],
    "frutiger-aero-lost-media": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Floppy_disk_3.5_inch.jpg/1200px-Floppy_disk_3.5_inch.jpg",
        "https://images.unsplash.com/photo-1614624532983-4ce03382d63d?w=1200&q=85",
    ],
    "sicnorp-unmarked-package": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Plain_brown_box.jpg/1200px-Plain_brown_box.jpg",
        "https://images.unsplash.com/photo-1566576721346-4c3aea022cf3?w=1200&q=85",
    ],
    "irredeemable-purchase-bundle": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Shopping_bags.jpg/1200px-Shopping_bags.jpg",
        "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&q=85",
    ],
}


def commons_search(query: str, limit: int = 3) -> list[str]:
    params = urllib.parse.urlencode(
        {
            "action": "query",
            "generator": "search",
            "gsrsearch": f"filetype:bitmap {query}",
            "gsrnamespace": "6",
            "gsrlimit": str(limit),
            "prop": "imageinfo",
            "iiprop": "url",
            "iiurlwidth": "1400",
            "format": "json",
        }
    )
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.load(resp)
    pages = data.get("query", {}).get("pages", {})
    urls: list[str] = []
    for page in pages.values():
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        thumb = infos[0].get("thumburl") or infos[0].get("url")
        if thumb:
            urls.append(thumb)
    return urls


def download(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


def to_square_jpg(raw: bytes, dest: Path) -> None:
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


def fetch_one(pid: str, urls: list[str]) -> tuple[bool, str]:
    dest = OUT / f"{pid}.jpg"
    errors: list[str] = []
    for url in urls:
        try:
            raw = download(url)
            if len(raw) < 2000:
                errors.append(f"{url}: too small")
                continue
            to_square_jpg(raw, dest)
            return True, str(dest.relative_to(ROOT))
        except (urllib.error.HTTPError, urllib.error.URLError, OSError, Image.UnidentifiedImageError) as e:
            errors.append(f"{url}: {e}")
    return False, "; ".join(errors) if errors else "no urls"


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    ok: list[str] = []
    fail: dict[str, str] = {}

    # Augment failures with commons search fallbacks
    search_fallbacks: dict[str, str] = {
        "slut-truck-diecast-164": "diecast food truck toy",
        "general-grant-smart-thermostat": "Nest learning thermostat",
        "jason-duval-two-apple-display-stand": "two red apples fruit",
        "pord-thermometer": "digital meat thermometer",
        "possessed-amazon-return-pallet": "cardboard shipping boxes warehouse",
        "sicnorp-emergency-button": "red emergency push button",
        "2slimey-cardboard-cutout": "cardboard standee cutout",
        "odyssey-9-flight-recorder": "flight data recorder",
        "vice-city-evidence-box": "police evidence box",
        "o-algo-containment-box": "metal lock box storage",
    }

    ids = list(SOURCES.keys())
    for pid in ids:
        success, info = fetch_one(pid, SOURCES[pid])
        if success:
            ok.append(pid)
            print(f"OK {pid} -> {info}")
            continue
        if pid in search_fallbacks:
            try:
                extra = commons_search(search_fallbacks[pid])
                success2, info2 = fetch_one(pid, extra)
                if success2:
                    ok.append(pid)
                    print(f"OK {pid} (commons) -> {info2}")
                    continue
                fail[pid] = info2
            except Exception as e:  # noqa: BLE001
                fail[pid] = f"{info} | commons: {e}"
        else:
            fail[pid] = info
        print(f"FAIL {pid}: {fail[pid]}", file=sys.stderr)

    summary = {"ok": len(ok), "fail": len(fail), "files": [f"public/products/{p}.jpg" for p in sorted(ok)]}
    print(json.dumps(summary, indent=2))
    return 1 if fail else 0


if __name__ == "__main__":
    raise SystemExit(main())