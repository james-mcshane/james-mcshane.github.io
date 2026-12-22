#!/usr/bin/env python3
"""Make the smaller copies of the Photography thumbnails that the page offers browsers.

Usage: python3 scripts/photo-sizes.py [--check]

A photograph's tile is drawn about 80 to 580 points wide, but its grid thumbnail NN-t.webp is 960 pixels on the long
side. Next to it this writes NN-400.webp, NN-480.webp, NN-600.webp and NN-720.webp, each that many pixels wide, made
from the full-size NN.webp. A copy as wide as the thumbnail or wider is not made (a 640-pixel-wide portrait gets 400,
480 and 600). app.js lists the copies and the thumbnail in the tile's srcset, with the tile's measured width as its
sizes, so each screen fetches about what it shows.

The photographs are read from data.js with node, the way app.js reads them. Run this after adding, replacing or
renumbering photographs. The same photograph always gives the same bytes, so photographs that did not change show no
git change, and copies of numbers that no longer exist are deleted. --check writes nothing; it lists copies that are
missing, the wrong size or left over, and exits 1 if there are any.
"""
import argparse
import io
import json
from pathlib import Path
import re
import subprocess
import sys

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PHOTOS = ROOT / 'assets' / 'photos'
# Keep in step with PHOTO_WIDTHS and the thumbnail's 960-pixel long side in app.js.
WIDTHS = (400, 480, 600, 720)
THUMB_LONG_SIDE = 960
QUALITY = 82
COPY_NAME = re.compile(r'^(\d+)-(\d+)\.webp$')
LIST_PHOTOS = r"""
const vm = require('vm'), fs = require('fs');
const context = { window: {} };
context.window.window = context.window;
vm.createContext(context);
for (const file of ['media.js', 'data.js']) vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
console.log(JSON.stringify(context.window.PORTFOLIO.photos.map(({ thumb, full, w, h }) => ({ thumb, full, w, h }))));
"""


def photos():
    found = json.loads(subprocess.run(['node', '-e', LIST_PHOTOS], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
    for photo in found:
        photo['thumb'], photo['full'] = photo['thumb'].split('?')[0], photo['full'].split('?')[0]
    return found


def thumb_width(photo):
    # The same sum app.js does, from the full-size width and height listed in data.js.
    return round(THUMB_LONG_SIDE * photo['w'] / max(photo['w'], photo['h']))


def copy_bytes(source, width, quality):
    height = round(source.height * width / source.width)
    out = io.BytesIO()
    source.resize((width, height), Image.LANCZOS).save(out, 'WEBP', quality=quality, method=6)
    return out.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--check', action='store_true', help='report missing, wrong-size or left-over copies without writing')
    parser.add_argument('--quality', type=int, default=QUALITY, help=f'WebP quality, for comparing settings (default {QUALITY})')
    args = parser.parse_args()
    problems, written, wanted = [], 0, set()
    listed = photos()
    for photo in listed:
        full, thumb = ROOT / photo['full'], ROOT / photo['thumb']
        match = re.fullmatch(r'(assets/photos/\d+)-t\.webp', photo['thumb'])
        if not match or not full.exists() or not thumb.exists():
            problems.append(f"{photo['thumb']}: not an assets/photos/NN-t.webp thumbnail with its NN.webp beside it")
            continue
        with Image.open(thumb) as image:
            if image.width != thumb_width(photo):
                problems.append(f"{photo['thumb']}: {image.width} pixels wide, but app.js will describe it as {thumb_width(photo)}")
        source = None
        for width in (w for w in WIDTHS if w < thumb_width(photo)):
            target = ROOT / f'{match.group(1)}-{width}.webp'
            wanted.add(target.name)
            if args.check:
                if not target.exists():
                    problems.append(f'{target.relative_to(ROOT)}: missing')
                else:
                    with Image.open(target) as copy:
                        want = (width, round(photo['h'] * width / photo['w']))
                        if copy.width != width or abs(copy.height - want[1]) > 1:
                            problems.append(f'{target.relative_to(ROOT)}: {copy.size[0]}x{copy.size[1]}, expected about {want[0]}x{want[1]}')
                continue
            if source is None:
                with Image.open(full) as image:
                    image.load()
                    source = image.convert('RGB')
            data = copy_bytes(source, width, args.quality)
            if not target.exists() or target.read_bytes() != data:
                target.write_bytes(data)
                written += 1
    # Copies this script made for photographs, or widths, that are no longer listed.
    leftovers = sorted(p for p in PHOTOS.glob('*.webp') if COPY_NAME.match(p.name) and p.name not in wanted)
    if args.check:
        problems += [f'{p.relative_to(ROOT)}: left over, no photograph uses it' for p in leftovers]
        print('\n'.join(problems) if problems else 'All photograph copies are present and the right size.')
        return 1 if problems else 0
    for leftover in leftovers:
        leftover.unlink()
    print(f'{len(listed)} photographs; {written} copies written or updated; {len(leftovers)} left-over copies deleted.')
    for problem in problems:
        print(problem, file=sys.stderr)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
