#!/usr/bin/env python3
"""Make the smaller copies of the card stills, and of the hero reel's still, that the page offers browsers.

Usage: python3 scripts/card-sizes.py [--check]

A card is drawn about 160 to 360 points wide, but its still in assets/images is 960 pixels wide. Next to each
still NAME.webp this writes NAME-400.webp, NAME-480.webp and NAME-720.webp (WebP quality 82, never enlarged), and
app.js lists all four in the card's srcset so each screen fetches about what it shows. The reel's still gets the
same copies, listed in its srcset in index.html.

The stills are read from data.js and media.js with node, the way app.js reads them: the reel, films and campaigns.
Run this after adding or replacing a card still. The same still always gives the same bytes, so stills that did not
change show no git change. --check writes nothing; it lists copies that are missing or the wrong size and exits 1
if there are any.
"""
import argparse
import io
import json
from pathlib import Path
import subprocess
import sys

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
WIDTHS = (400, 480, 720)
LIST_STILLS = r"""
const vm = require('vm'), fs = require('fs');
const context = { window: {} };
context.window.window = context.window;
vm.createContext(context);
for (const file of ['media.js', 'data.js']) vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
const data = context.window.PORTFOLIO, media = context.window.PORTFOLIO_MEDIA || {};
const items = [data.reel, ...data.films, ...data.campaigns].map(item => Object.assign({}, item, media[item.id] || {}));
console.log(JSON.stringify(items.map(item => item.image).filter(Boolean)));
"""


def stills():
    found = json.loads(subprocess.run(['node', '-e', LIST_STILLS], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
    paths = []
    for src in found:
        path = src.split('?')[0]
        # app.js gives a srcset only to stills in assets/images/*.webp, so those are the ones that need copies.
        if path.startswith('assets/images/') and path.endswith('.webp') and path not in paths:
            paths.append(path)
    return paths


def copy_bytes(source, width):
    if source.width <= width:
        return None
    height = round(source.height * width / source.width)
    out = io.BytesIO()
    source.resize((width, height), Image.LANCZOS).save(out, 'WEBP', quality=82, method=6)
    return out.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--check', action='store_true', help='report missing or wrong-size copies without writing')
    args = parser.parse_args()
    problems, written, paths = [], 0, stills()
    for rel in paths:
        path = ROOT / rel
        if not path.exists():
            problems.append(f'{rel}: the still itself is missing')
            continue
        with Image.open(path) as image:
            image.load()
            source = image.convert('RGBA' if image.mode in ('RGBA', 'LA', 'P') else 'RGB')
        for width in WIDTHS:
            target = path.with_name(f'{path.stem}-{width}.webp')
            want = (min(width, source.width), round(source.height * min(width, source.width) / source.width))
            if args.check:
                if not target.exists():
                    problems.append(f'{target.relative_to(ROOT)}: missing')
                else:
                    with Image.open(target) as copy:
                        if copy.size != want:
                            problems.append(f'{target.relative_to(ROOT)}: {copy.size[0]}x{copy.size[1]}, expected {want[0]}x{want[1]}')
                continue
            # A still no wider than the copy is copied as it is, never enlarged, so the srcset never names a missing file.
            data = copy_bytes(source, width) or path.read_bytes()
            if not target.exists() or target.read_bytes() != data:
                target.write_bytes(data)
                written += 1
    if args.check:
        print('\n'.join(problems) if problems else 'All card still copies are present and the right size.')
        return 1 if problems else 0
    print(f'{len(paths)} stills; {written} copies written or updated.')
    for problem in problems:
        print(problem, file=sys.stderr)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
