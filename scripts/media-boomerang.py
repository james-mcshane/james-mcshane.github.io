#!/usr/bin/env python3
"""Make an authentic forward + reverse silent MP4 preview (3 seconds each way by default).

Usage: python3 scripts/media-boomerang.py SOURCE_FILE ASSET_ID [--start SECONDS] [--seconds LENGTH] [--width PIXELS] [--crop W:H:X:Y] [--reverse-first | --open-at SECONDS] [--crf 18-32]
Use --seconds for a shot shorter than three seconds, so the loop never crosses a cut.
Use --crop (source pixels, ffmpeg crop order) to trim letterbox bars baked into the source.
Use --reverse-first to open on the clip's last frame, when that is the better still.
Use --open-at to open partway into the clip, on a still in the middle of a movement: the loop plays
from there to the clip's end, back to its start, and forward again to the frame it opened on.
Requires ffmpeg/ffprobe. Only processes a supplied local source file; never
attempts to bypass a video's access restrictions. Output is H.264/yuv420p,
24fps, 960px wide unless --width says otherwise, fast-start, with a matching still in assets/images.
"""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', type=Path)
parser.add_argument('asset_id')
parser.add_argument('--start', type=float, default=0)
parser.add_argument('--seconds', type=float, default=3)
parser.add_argument('--width', type=int, default=960)
parser.add_argument('--crop', default='')
parser.add_argument('--reverse-first', action='store_true')
parser.add_argument('--open-at', type=float, default=None)
parser.add_argument('--crf', type=int, default=24)
args = parser.parse_args()
if not args.asset_id or any(c not in 'abcdefghijklmnopqrstuvwxyz0123456789-' for c in args.asset_id):
    parser.error('asset_id must contain only lowercase letters, digits and hyphens')
if args.start < 0:
    parser.error('--start must not be negative')
if not 0.5 <= args.seconds <= 3:
    parser.error('--seconds must be between 0.5 and 3')
if not 18 <= args.crf <= 32:
    parser.error('--crf must be between 18 and 32')
if not 480 <= args.width <= 1920 or args.width % 2:
    parser.error('--width must be an even number between 480 and 1920')
if args.crop and (args.crop.count(':') != 3 or not args.crop.replace(':', '').isdigit()):
    parser.error('--crop must be W:H:X:Y in source pixels')
crop = f'crop={args.crop},' if args.crop else ''
order = '[back][f]' if args.reverse_first else '[f][back]'
frames = round(args.seconds * 24)
open_frame = None
if args.open_at is not None:
    if args.reverse_first:
        parser.error('--open-at and --reverse-first cannot be combined')
    open_frame = round(args.open_at * 24)
    if not 0 < open_frame < frames:
        parser.error('--open-at must fall inside the clip')
root = Path(__file__).resolve().parents[1]
output = root / 'assets/media' / f'{args.asset_id}.mp4'
poster = root / 'assets/images' / f'{args.asset_id}-preview.webp'
output.parent.mkdir(parents=True, exist_ok=True)
poster.parent.mkdir(parents=True, exist_ok=True)
source_info = json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries',
    'format=duration','-of','json',str(args.source)]))
if float(source_info['format']['duration']) < args.start + args.seconds:
    parser.error('source must contain the full clip length from the chosen offset')
head = f'[0:v]fps=24,trim=end_frame={frames},setpts=PTS-STARTPTS,{crop}scale={args.width}:-2,setsar=1,'
tail = 'format=yuv420p,setparams=color_primaries=bt709:color_trc=iec61966-2-1:colorspace=bt709[v]'
if open_frame is None:
    filters = (head + 'split=2[f][r];[r]reverse,setpts=PTS-STARTPTS[back];'
               f'{order}concat=n=2:v=1:a=0,' + tail)
else:
    # The same forward and reverse frames, rotated to open on open_frame: from there to the end,
    # back to the start, then forward to the frame before it, so the loop rejoins its first frame.
    filters = (head + 'split=3[x][y][z];'
               f'[x]trim=start_frame={open_frame},setpts=PTS-STARTPTS[a];[y]reverse,setpts=PTS-STARTPTS[b];'
               f'[z]trim=end_frame={open_frame},setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0,' + tail)
# The filter graph tags the transfer sRGB, not BT.709: macOS browsers lift BT.709 video about seven
# levels brighter than the matching still, so an untagged loop visibly brightens as it fades in over
# it. The tag has to be set in the graph (setparams); ffmpeg lets the frames override -color_trc.
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-ss',str(args.start),
    '-i',str(args.source),'-filter_complex',filters,'-map','[v]','-an','-c:v','libx264',
    '-crf',str(args.crf),'-preset','slow','-movflags','+faststart',str(output)],check=True)
with tempfile.TemporaryDirectory(prefix='portfolio-poster-') as temp:
    frame = Path(temp) / 'first-frame.png'
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(output),
        '-frames:v','1',str(frame)],check=True)
    subprocess.run(['cwebp','-quiet','-q','88',str(frame),'-o',str(poster)],check=True)
info = json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries',
    'format=duration,size:stream=codec_name,codec_type,width,height,r_frame_rate,nb_frames,color_transfer',
    '-of','json',str(output)]))
assert abs(float(info['format']['duration']) - frames / 12) < 0.05
assert len(info['streams']) == 1 and info['streams'][0]['codec_type'] == 'video'
assert info['streams'][0]['nb_frames'] == str(frames * 2)
assert info['streams'][0].get('color_transfer') == 'iec61966-2-1', 'loop is not tagged sRGB'
info.update(preview=str(output.relative_to(root)), poster=str(poster.relative_to(root)),
            source_file=args.source.name, source_offset=args.start,
            forward_seconds=frames / 24,reverse_seconds=frames / 24,
            reverse_first=args.reverse_first,
            open_at_seconds=None if open_frame is None else open_frame / 24)
print(json.dumps(info,indent=2))
