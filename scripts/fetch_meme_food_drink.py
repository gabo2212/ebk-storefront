#!/usr/bin/env python3
"""Download meme-targeted Food/Drink product images → public/products/{catalogId}.jpg"""
from __future__ import annotations

import json
import subprocess
import time
import urllib.parse
import urllib.request
from io import BytesIO
from pathlib import Path

from PIL import Image

from meme_food_drink_sources import MEME_SOURCES

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "products"
SIZE = 800
UA = "AmagoonImageSwarm/1.0 (educational storefront demo)"
WIKI_CACHE: dict[str, str] = {}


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
    time.sleep(2.0)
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


def fetch_bytes(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.read()


def save_square(data: bytes, dest: Path, gravity: str = "center") -> None:
    im = Image.open(BytesIO(data)).convert("RGB")
    w, h = im.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    im = im.crop((left, top, left + side, top + side))
    im = im.resize((SIZE, SIZE), Image.Resampling.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest, "JPEG", quality=88, optimize=True)


def magick_square(src: Path, dest: Path) -> None:
    subprocess.run(
        [
            "magick",
            str(src),
            "-auto-orient",
            "-gravity",
            "center",
            "-resize",
            f"{SIZE}x{SIZE}^",
            "-extent",
            f"{SIZE}x{SIZE}",
            "-quality",
            "88",
            str(dest),
        ],
        check=True,
        capture_output=True,
    )


def resolve_src(token: str) -> bytes | None:
    if token.startswith("WIKI:"):
        url = wiki_thumb(token[5:])
        return fetch_bytes(url) if url else None
    if token.startswith("COMPOSITE:"):
        return render_composite(token[10:])
    return fetch_bytes(token)


def render_composite(kind: str) -> bytes | None:
    tmp = OUT / "_tmp_composite.jpg"
    if kind == "stalin_mbappe":
        s = wiki_thumb("Joseph_Stalin_1945.jpg")
        m = wiki_thumb("Kylian_Mbappé_2018.jpg")
        if not s or not m:
            return None
        subprocess.run(
            [
                "magick",
                f"({s})",
                f"({m})",
                "+append",
                "-resize",
                f"{SIZE}x{SIZE}!",
                str(tmp),
            ],
            check=True,
            capture_output=True,
        )
    elif kind == "carti_cup_wings":
        carti = wiki_thumb("Playboi Carti, Clout Festival 2024 05 (cropped).jpg")
        wings = "https://images.unsplash.com/photo-1567620832902-9fc6debc209f?w=1200&q=80"
        if carti:
            subprocess.run(
                [
                    "magick",
                    f"({carti})",
                    "-resize",
                    "800x400^",
                    "-gravity",
                    "center",
                    "-extent",
                    "800x400",
                    f"({wings})",
                    "-resize",
                    "800x400^",
                    "-gravity",
                    "center",
                    "-extent",
                    "800x400",
                    "-append",
                    str(tmp),
                ],
                check=True,
                capture_output=True,
            )
        else:
            return fetch_bytes(wings)
    elif kind == "button_tenders":
        btn = wiki_thumb("Emergency stop button.jpg") or wiki_thumb("Push button.jpg")
        tend = "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Chicken_nuggets.jpg/1280px-Chicken_nuggets.jpg"
        if btn:
            subprocess.run(
                [
                    "magick",
                    f"({btn})",
                    f"({tend})",
                    "+append",
                    "-resize",
                    f"{SIZE}x{SIZE}!",
                    str(tmp),
                ],
                check=True,
                capture_output=True,
            )
        else:
            return fetch_bytes(tend)
    elif kind == "calc_fries":
        calc = wiki_thumb("TI-84 Plus Calculator.jpg")
        fries = "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/French_Fries.JPG/1280px-French_Fries.JPG"
        if calc:
            subprocess.run(
                [
                    "magick",
                    f"({calc})",
                    f"({fries})",
                    "+append",
                    "-resize",
                    f"{SIZE}x{SIZE}!",
                    str(tmp),
                ],
                check=True,
                capture_output=True,
            )
        else:
            return fetch_bytes(fries)
    elif kind == "frutiger_yams":
        bg = wiki_thumb("Frutiger Aero Bubbles And Grass-Square.jpg")
        yam = "https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Sweet_potatoes.jpg/800px-Sweet_potatoes.jpg"
        if bg:
            subprocess.run(
                [
                    "magick",
                    f"({bg})",
                    "-resize",
                    f"{SIZE}x{SIZE}^",
                    "-extent",
                    f"{SIZE}x{SIZE}",
                    f"({yam})",
                    "-resize",
                    "360x360",
                    "-gravity",
                    "south",
                    "-composite",
                    str(tmp),
                ],
                check=True,
                capture_output=True,
            )
        else:
            return fetch_bytes(yam)
    elif kind == "polar_chips":
        bear = wiki_thumb("Polar_bear_(Ursus_maritimus).jpg")
        chips = "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Potato_chips.jpg/1280px-Potato_chips.jpg"
        if bear:
            subprocess.run(
                [
                    "magick",
                    f"({bear})",
                    f"({chips})",
                    "+append",
                    "-resize",
                    f"{SIZE}x{SIZE}!",
                    str(tmp),
                ],
                check=True,
                capture_output=True,
            )
        else:
            return fetch_bytes(chips)
    elif kind == "oreo_toothpaste":
        oreo = wiki_thumb("Oreo-Two-Stacked.jpg")
        paste = wiki_thumb("Toothpasteonbrush.jpg")
        if oreo and paste:
            subprocess.run(
                [
                    "magick",
                    f"({oreo})",
                    f"({paste})",
                    "+append",
                    "-resize",
                    f"{SIZE}x{SIZE}!",
                    str(tmp),
                ],
                check=True,
                capture_output=True,
            )
        elif oreo:
            return fetch_bytes(oreo)
        else:
            return None
    elif kind == "gta_apples":
        logo = "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Grand_Theft_Auto_VI_logo.svg/1280px-Grand_Theft_Auto_VI_logo.svg.png"
        apples = wiki_thumb("Red Apples.jpg") or "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Red_Apple.jpg/1280px-Red_Apple.jpg"
        subprocess.run(
            [
                "magick",
                f"({logo})",
                "-resize",
                "400x400",
                f"({apples})",
                "-resize",
                "400x400",
                f"({apples})",
                "-resize",
                "400x400",
                "+append",
                "-append",
                "-resize",
                f"{SIZE}x{SIZE}!",
                str(tmp),
            ],
            check=True,
            capture_output=True,
        )
    elif kind == "baja_distort":
        can = wiki_thumb("Mountain Dew Baja Blast Can.jpg")
        if not can:
            return None
        subprocess.run(
            [
                "magick",
                f"({can})",
                "-resize",
                f"{SIZE}x{SIZE}^",
                "-extent",
                f"{SIZE}x{SIZE}",
                "-modulate",
                "100,150",
                "-spread",
                "3",
                "-swirl",
                "15",
                str(tmp),
            ],
            check=True,
            capture_output=True,
        )
    elif kind == "washington_water":
        gw = wiki_thumb("George Washington Portrait (Gilbert Stuart).jpg") or wiki_thumb(
            "Gilbert Stuart Williamstown Portrait of George Washington.jpg"
        )
        water = "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1200&q=80"
        if gw:
            subprocess.run(
                [
                    "magick",
                    f"({gw})",
                    f"({water})",
                    "+append",
                    "-resize",
                    f"{SIZE}x{SIZE}!",
                    str(tmp),
                ],
                check=True,
                capture_output=True,
            )
        else:
            return fetch_bytes(water)
    elif kind == "nickeh30_butcher":
        fn = wiki_thumb("Fortnite logo.svg") or wiki_thumb("Fortnite Logo.png")
        meat = "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&q=80"
        if fn:
            subprocess.run(
                [
                    "magick",
                    f"({fn})",
                    "-resize",
                    "400x400",
                    f"({meat})",
                    "-resize",
                    "400x400",
                    "+append",
                    "-resize",
                    f"{SIZE}x{SIZE}!",
                    str(tmp),
                ],
                check=True,
                capture_output=True,
            )
        else:
            return fetch_bytes(meat)
    elif kind == "grant_cola":
        grant = wiki_thumb("Ulysses S Grant by Brady-Handy.jpg")
        cola = wiki_thumb("Coca-Cola can.jpg") or "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Coke_can.jpg/1280px-Coke_can.jpg"
        if grant:
            subprocess.run(
                [
                    "magick",
                    f"({grant})",
                    f"({cola})",
                    "+append",
                    "-resize",
                    f"{SIZE}x{SIZE}!",
                    str(tmp),
                ],
                check=True,
                capture_output=True,
            )
        else:
            return fetch_bytes(cola)
    else:
        return None
    return tmp.read_bytes() if tmp.exists() else None


def process_id(pid: str, label: str, sources: list[str]) -> tuple[str, str, str] | tuple[str, str, None]:
    dest = OUT / f"{pid}.jpg"
    errors: list[str] = []
    for src in sources:
        try:
            data = resolve_src(src)
            if not data or len(data) < 1500:
                errors.append(f"{src}: empty/small")
                continue
            save_square(data, dest)
            return (pid, label, str(dest.relative_to(ROOT)))
        except Exception as e:
            errors.append(f"{src}: {e}")
    return (pid, label, None)


def main() -> None:
    results_ok: list[tuple[str, str, str]] = []
    results_fail: list[tuple[str, str, str]] = []
    for pid, (label, sources) in MEME_SOURCES.items():
        pid, label, path = process_id(pid, label, sources)
        if path:
            results_ok.append((pid, label, path))
            print(f"OK\t{pid}\t{label}\t{path}")
        else:
            results_fail.append((pid, label, "all sources failed"))
            print(f"FAIL\t{pid}\t{label}")
    print("\n--- summary ---")
    print(f"ok={len(results_ok)} fail={len(results_fail)}")


if __name__ == "__main__":
    main()