"""Prepare a private source photo for publication. Requires Pillow."""
import argparse
from pathlib import Path
from PIL import Image, ImageOps

parser = argparse.ArgumentParser()
parser.add_argument("source", type=Path)
parser.add_argument("destination", type=Path, help="Public .webp file")
parser.add_argument("--portrait", action="store_true", help="Crop to 4:5")
parser.add_argument("--focus", type=float, nargs=2, default=(0.5, 0.4),
                    metavar=("X", "Y"), help="Crop centering, each from 0 to 1")
args = parser.parse_args()
if args.source.resolve() == args.destination.resolve() or args.destination.suffix.lower() != ".webp":
    parser.error("Use a different destination with a .webp extension.")
if not all(0 <= n <= 1 for n in args.focus):
    parser.error("Focus values must be between 0 and 1.")
with Image.open(args.source) as source:
    image = ImageOps.exif_transpose(source).convert("RGB")
    if args.portrait:
        w, h = image.size
        width = min(w, round(h * 4 / 5))
        height = min(h, round(w * 5 / 4))
        image = ImageOps.fit(image, (width, height), centering=tuple(args.focus))
    image.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
    # A fresh image prevents EXIF, GPS, XMP, ICC and other source metadata being saved.
    clean = Image.frombytes("RGB", image.size, image.tobytes())
args.destination.parent.mkdir(parents=True, exist_ok=True)
clean.save(args.destination, "WEBP", quality=82, method=6)
with Image.open(args.destination) as check:
    if check.getexif() or any(k in check.info for k in ("exif", "xmp", "icc_profile")):
        raise RuntimeError("Unexpected metadata in output")
    print(f"Saved {args.destination} ({check.width} × {check.height}), metadata checked.")
