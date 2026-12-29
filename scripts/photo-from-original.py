#!/usr/bin/env python3
"""Make a photograph's files from its original.

Usage: python3 scripts/photo-from-original.py NUMBER ORIGINAL [--out FOLDER]

Writes three files to assets/photos/ (or FOLDER): NN.webp (2048 pixels on the long side, WebP quality 82), which the
viewer opens with; NN-t.webp (960, quality 76) for the grid; and NN-large.webp (4096, quality 90), which the viewer lays
over the first one. Nothing is enlarged: a smaller original keeps its own size, and one of 2048 pixels or less is saved
at quality 95, as it is compressed again without being scaled down. Colours end up in sRGB, and camera details and
location are left out.

It prints the width and height for the photograph's entry in data.js. If the number showed another picture or file
before, bump PHOTOS_VERSION there. Then run scripts/photo-sizes.py for the smaller grid copies.
"""
import argparse
import io
from pathlib import Path

from PIL import Image, ImageCms, ImageOps

PHOTOS = Path(__file__).resolve().parent.parent / 'assets' / 'photos'
FILES = (('', 2048, 82), ('-t', 960, 76), ('-large', 4096, 90))


def original(path):
    with Image.open(path) as image:
        profile = image.info.get('icc_profile')
        image = ImageOps.exif_transpose(image)
        if profile:
            profile = ImageCms.ImageCmsProfile(io.BytesIO(profile))
            if not ImageCms.getProfileDescription(profile).startswith('sRGB'):
                image = ImageCms.profileToProfile(image, profile, ImageCms.createProfile('sRGB'), outputMode='RGB')
        return image.convert('RGB')


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('number', type=int)
    parser.add_argument('original', type=Path)
    parser.add_argument('--out', type=Path, default=PHOTOS, help='write somewhere else, to compare first')
    args = parser.parse_args()
    Image.MAX_IMAGE_PIXELS = None
    source = original(args.original)
    long_side = max(source.size)
    for suffix, size, quality in FILES:
        scale = min(1, size / long_side)
        image = source.resize((round(source.width * scale), round(source.height * scale)), Image.LANCZOS) if scale < 1 else source
        if suffix == '-large' and long_side <= 2048:
            quality = 95
        target = args.out / f'{args.number:02d}{suffix}.webp'
        # The original's metadata would otherwise come along when the image is not scaled.
        image.info.clear()
        image.save(target, 'WEBP', quality=quality, method=6)
        print(f'{target}: {image.width}x{image.height}, {target.stat().st_size / 1e6:.2f} MB')
        if not suffix:
            entry = f'data.js entry {args.number}: [{image.width}, {image.height}, "..."]'
    print(entry)


if __name__ == '__main__':
    main()
