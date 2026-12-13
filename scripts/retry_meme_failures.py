#!/usr/bin/env python3
"""Second pass: download-first, then PIL/ImageMagick local compositing."""
from __future__ import annotations

import subprocess
import urllib.request
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageChops, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "products"
TMP = OUT / "_retry_parts"
UA = "AmagoonImageSwarm/1.0"
SIZE = 800


def fetch(url: str) -> Image.Image:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=90) as r:
        data = r.read()
    return Image.open(BytesIO(data)).convert("RGB")


def sq(im: Image.Image, size: int = SIZE) -> Image.Image:
    im = ImageOps.exif_transpose(im)
    w, h = im.size
    s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w + s) // 2, (h + s) // 2))
    return im.resize((size, size), Image.Resampling.LANCZOS)


def save(im: Image.Image, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    sq(im).save(dest, "JPEG", quality=88, optimize=True)


def hstack(a: Image.Image, b: Image.Image) -> Image.Image:
    a = a.resize((SIZE // 2, SIZE))
    b = b.resize((SIZE // 2, SIZE))
    out = Image.new("RGB", (SIZE, SIZE))
    out.paste(a, (0, 0))
    out.paste(b, (SIZE // 2, 0))
    return out


def main() -> None:
    TMP.mkdir(exist_ok=True)
    jobs: list[tuple[str, str, callable]] = []

    def job(pid: str, label: str, fn):
        jobs.append((pid, label, fn))

    job(
        "chester-hot-fries-possessed-edition",
        "Flamin' Hot fries · possessed (darkened snack shot)",
        lambda: save(
            ImageEnhance.Brightness(fetch(
                "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=1200"
            )).enhance(0.65).filter(ImageFilter.GaussianBlur(0.5)),
            OUT / "chester-hot-fries-possessed-edition.jpg",
        ),
    )
    job(
        "stalin-mbapp-dictator-wrap",
        "Stalin + Mbappé dictator wrap meme",
        lambda: save(
            hstack(
                fetch(
                    "https://upload.wikimedia.org/wikipedia/commons/7/7d/Joseph_Stalin_1945.jpg"
                ),
                fetch(
                    "https://upload.wikimedia.org/wikipedia/commons/e/e5/Kylian_Mbapp%C3%A9_2018.jpg"
                ),
            ),
            OUT / "stalin-mbapp-dictator-wrap.jpg",
        ),
    )
    job(
        "sicnorp-button-tenders",
        "Red push button + nuggets (Sicnorp emergency)",
        lambda: save(
            hstack(
                fetch(
                    "https://images.pexels.com/photos/4483612/pexels-photo-4483612.jpeg?auto=compress&cs=tinysrgb&w=1200"
                ),
                fetch(
                    "https://images.unsplash.com/photo-1562967914-608f82629710?w=1200"
                ),
            ),
            OUT / "sicnorp-button-tenders.jpg",
        ),
    )
    job(
        "pleccative-number-fries",
        "Calculator + fries pleccative number",
        lambda: save(
            hstack(
                fetch(
                    "https://images.pexels.com/photos/6238307/pexels-photo-6238307.jpeg?auto=compress&cs=tinysrgb&w=1200"
                ),
                fetch(
                    "https://images.pexels.com/photos/1437267/pexels-photo-1437267.jpeg?auto=compress&cs=tinysrgb&w=1200"
                ),
            ),
            OUT / "pleccative-number-fries.jpg",
        ),
    )
    job(
        "chud-fatigue-microwave-dinner",
        "Microwave/TV dinner chud fatigue",
        lambda: save(
            fetch("https://images.unsplash.com/photo-1598866594230-a7c12856260f?w=1200"),
            OUT / "chud-fatigue-microwave-dinner.jpg",
        ),
    )
    def _o_algo_nuggets():
        base = sq(fetch("https://images.unsplash.com/photo-1562967914-608f82629710?w=1200"))
        key = ImageOps.grayscale(
            fetch(
                "https://images.pexels.com/photos/1148820/pexels-photo-1148820.jpeg?auto=compress&cs=tinysrgb&w=600"
            )
        ).resize((280, 280))
        base.paste(key, ((SIZE - 280) // 2, (SIZE - 280) // 2))
        save(base, OUT / "o-algo-key-shaped-nuggets.jpg")

    jobs.append(("o-algo-key-shaped-nuggets", "Nuggets with key overlay (O Algo)", _o_algo_nuggets))
    job(
        "code-rot-yams",
        "Sepia decayed yams code rot",
        lambda: save(
            ImageOps.colorize(
                ImageOps.grayscale(
                    fetch(
                        "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=1200"
                    )
                ),
                black="#2a1810",
                white="#c4a574",
            ),
            OUT / "code-rot-yams.jpg",
        ),
    )
    job(
        "polar-bear-expired-potato-chips",
        "Polar bear + Oreo/chips expired meme",
        lambda: save(
            hstack(
                fetch(
                    "https://images.unsplash.com/photo-1589656966895-2f33e7653819?w=1200"
                ),
                fetch(
                    "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=1200"
                ),
            ),
            OUT / "polar-bear-expired-potato-chips.jpg",
        ),
    )
    job(
        "i-got-so-mad-toothpaste-oreos",
        "Oreos + toothpaste prank",
        lambda: save(
            hstack(
                fetch(
                    "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=1200"
                ),
                fetch(
                    "https://images.pexels.com/photos/3735640/pexels-photo-3735640.jpeg?auto=compress&cs=tinysrgb&w=1200"
                ),
            ),
            OUT / "i-got-so-mad-toothpaste-oreos.jpg",
        ),
    )
    job(
        "washington-water",
        "DC monument + lukewarm water glass",
        lambda: save(
            hstack(
                fetch(
                    "https://images.unsplash.com/photo-1564501049422-9346d4cbadba?w=1200"
                ),
                fetch(
                    "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1200"
                ),
            ),
            OUT / "washington-water.jpg",
        ),
    )
    job(
        "yanito932-distorted-baja-blast",
        "Green-tinted blurred soda (distorted Baja)",
        lambda: save(
            ImageEnhance.Color(
                fetch("https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=1200").filter(
                    ImageFilter.GaussianBlur(2)
                ),
            ).enhance(1.8),
            OUT / "yanito932-distorted-baja-blast.jpg",
        ),
    )
    job(
        "o-algo-mystery-fanta",
        "Orange soda boosted saturation (mystery Fanta)",
        lambda: save(
            ImageEnhance.Color(
                fetch(
                    "https://images.pexels.com/photos/5059069/pexels-photo-5059069.jpeg?auto=compress&cs=tinysrgb&w=1200"
                )
            ).enhance(1.5),
            OUT / "o-algo-mystery-fanta.jpg",
        ),
    )
    job(
        "europa-moon-water",
        "Europa moon + ice water",
        lambda: save(
            hstack(
                fetch(
                    "https://upload.wikimedia.org/wikipedia/commons/5/54/Europa-moon.jpg"
                ),
                fetch(
                    "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1200"
                ),
            ),
            OUT / "europa-moon-water.jpg",
        ),
    )
    job(
        "general-grant-room-temperature-cola",
        "Monument/grant era + room-temp cola",
        lambda: save(
            hstack(
                fetch(
                    "https://images.unsplash.com/photo-1564501049422-9346d4cbadba?w=1200"
                ),
                fetch(
                    "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=1200"
                ),
            ),
            OUT / "general-grant-room-temperature-cola.jpg",
        ),
    )
    job(
        "osamason-nocturnal-energy",
        "OsamaSon portrait + energy drink",
        lambda: save(
            hstack(
                Image.open(OUT / "osamason-gucci-man-meal.jpg").convert("RGB"),
                fetch(
                    "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=1200"
                ),
            ),
            OUT / "osamason-nocturnal-energy.jpg",
        ),
    )

    ok, fail = [], []
    for pid, label, fn in jobs:
        try:
            fn()
            ok.append((pid, label))
            print("OK", pid)
        except Exception as e:
            fail.append((pid, str(e)))
            print("FAIL", pid, e)
    print("ok", len(ok), "fail", len(fail))

    # cleanup
    for p in TMP.glob("*"):
        p.unlink(missing_ok=True)
    TMP.rmdir()


if __name__ == "__main__":
    main()