#!/usr/bin/env python3
"""Fetch CC-licensed food/drink images via Openverse → 800×800 JPG."""
from __future__ import annotations

import json
import subprocess
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "products"
UA = "ImageSwarmAgent/1.0 (amagoon school project; contact@example.com)"

SEARCH: dict[str, str] = {
    "chester-hot-fries-possessed": "flamin hot cheetos chips",
    "extra-cheese-extra-please-burger": "cheeseburger extra cheese",
    "stalin-mbappe-dictator-wrap": "chicken wrap sandwich",
    "vice-city-butcher-special": "raw steak meat butcher",
    "slut-truck-meal": "food truck meal",
    "ebk-everybody-plate": "soul food dinner plate",
    "carti-red-cup-wings": "buffalo chicken wings",
    "huss-locked-in-nuggets": "chicken nuggets",
    "third-option-pord-sandwich": "deli sandwich",
    "sicnorp-button-tenders": "chicken tenders",
    "pleccative-number-fries": "french fries",
    "mini-producer-w-chews": "starburst fruit candy chews",
    "l-nibbles": "snack mix nuts",
    "frutiger-aero-yams": "sweet potato",
    "2slimey-side-profile-sub": "submarine sandwich sub",
    "yanito932-deep-fried-808s": "fried chicken crispy",
    "blow-your-shit-smoove-off-fiber": "bran cereal fiber",
    "jason-duval-two-apples": "red apples fruit",
    "lucia-will-appreciate-groceries": "grocery bag vegetables",
    "about-to-lose-tempura-shrimp": "tempura shrimp",
    "talking-john-dog-mystery-meat": "hot dog mustard",
    "trian-breakfast-sandwich": "breakfast sandwich egg bacon",
    "chud-fatigue-microwave-dinner": "tv dinner frozen meal tray",
    "o-algo-key-shaped-nuggets": "chicken nuggets fast food",
    "odyssey-9-emergency-rations": "MRE military ration meal",
    "code-rot-yams": "candied yams",
    "polar-bear-expired-chips": "potato chips bag",
    "toothpaste-oreos": "oreo cookies",
    "nickeh30-butcher-plate": "bbq meat platter ribs",
    "osamason-gucci-man-meal": "fast food combo burger fries",
    "slut-truck-fountain-drink": "soda fountain cup drink",
    "carti-red-cup": "red solo cup plastic party",
    "huss-energy": "energy drink can red bull",
    "pord-temperature-water": "plastic water bottle",
    "its-fucking-over-smoothie": "fruit smoothie pink",
    "ebk-elite-juice": "orange juice glass",
    "ice-cold-cola-extra-please": "coca cola ice cold bottle",
    "early-life-crisis-lean": "grape soda purple drink",
    "washington-water": "bottled water",
    "mini-producer-w-juice": "apple juice box kids",
    "yanito932-baja-blast": "mountain dew soda green",
    "frutiger-aero-aquarium-water": "blue water glass aquatic",
    "2slimey-slush": "slushie frozen drink ice",
    "trian-afternoon-coffee": "latte coffee cup",
    "chud-fatigue-relief-drink": "gatorade sports drink",
    "o-algo-mystery-fanta": "fanta orange soda",
    "europa-moon-water": "ice water glass cold",
    "general-grant-room-temp-cola": "cola soda can",
    "osamason-nocturnal-energy": "monster energy drink can",
    "all-red-gatorade": "red gatorade fruit punch",
}

# Hard-coded Openverse/Wikimedia direct URLs when search is weak (verified at batch time).
OVERRIDE_URL: dict[str, str] = {}


def openverse_first(query: str) -> str | None:
    q = urllib.parse.urlencode({"q": query, "page_size": "5", "mature": "false"})
    req = urllib.request.Request(
        f"https://api.openverse.engineering/v1/images/?{q}",
        headers={"User-Agent": UA},
    )
    with urllib.request.urlopen(req, timeout=45) as r:
        data = json.load(r)
    for hit in data.get("results", []):
        url = hit.get("url")
        w, h = hit.get("width") or 0, hit.get("height") or 0
        if not url or url.endswith(".svg"):
            continue
        if w and h and min(w, h) < 200:
            continue
        return url
    return None


def crop_save(src: Path, dest: Path) -> None:
    subprocess.run(
        [
            "magick",
            str(src),
            "-auto-orient",
            "-gravity",
            "center",
            "-resize",
            "800x800^",
            "-extent",
            "800x800",
            "-quality",
            "88",
            str(dest),
        ],
        check=True,
        capture_output=True,
    )


def download(url: str, dest: Path) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=90) as r:
        data = r.read()
    if len(data) < 1500:
        raise ValueError(f"too small ({len(data)} bytes)")
    tmp = dest.with_suffix(".bin")
    tmp.write_bytes(data)
    crop_save(tmp, dest)
    tmp.unlink(missing_ok=True)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    written: list[str] = []
    failed: list[tuple[str, str]] = []
    for slug, query in SEARCH.items():
        dest = OUT / f"{slug}.jpg"
        try:
            url = OVERRIDE_URL.get(slug) or openverse_first(query)
            if not url:
                failed.append((slug, "openverse: no result"))
                time.sleep(1.0)
                continue
            download(url, dest)
            written.append(f"public/products/{slug}.jpg")
        except Exception as e:
            failed.append((slug, str(e)))
            dest.unlink(missing_ok=True)
        time.sleep(1.2)
    print("WRITTEN:", len(written))
    for w in written:
        print(" ", w)
    print("FAILED:", len(failed))
    for slug, reason in failed:
        print(" ", slug, "->", reason)


if __name__ == "__main__":
    main()