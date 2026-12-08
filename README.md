# James McShane Portfolio

A personal portfolio for cinematography, creative direction, and software, built as a lightweight static site for [james-mcshane.github.io](https://james-mcshane.github.io/).

## Run locally

Run `python3 -m http.server 8766` from this repository, then open `http://localhost:8766`.

There is no build step or package installation. GitHub Pages serves the repository root from `main`. Local changes are not published until they are committed and pushed.

## Edit the work

- `data.js`: sourced credits, titles, descriptions, images, links, and development statuses for the reel, 23 films, 11 campaigns, and 11 software projects.
- `media.js`: verified local motion preview mappings. Entries without a preview retain their original still.
- A film entry in `data.js` may carry `video`, the URL of a self-hosted MP4. It then plays in a native player inside the project dialog instead of a YouTube or Vimeo embed. See Self-hosted video below.
- `index.html`: page structure, introduction, biography, and contact information.
- `styles.css`: responsive typography, colors, layouts, and interaction states.
- `app.js`: gallery and index views, filters, shareable project dialogs, keyboard behavior, and optional motion previews.
- `assets/`: locally hosted, optimized images, fonts and short media previews. Font licenses are included next to the font files.

Project links use `#project/<id>`. `#campaigns` and `#projects` select their gallery directly. Video, whether self-hosted or a YouTube or Vimeo player, is loaded only after a project or the reel is opened. Closing a dialog removes the player. The page otherwise makes no third-party requests and has no analytics or tracking scripts.

## Motion previews

Previews are real clips of up to three seconds followed by the same frames in reverse, encoded as silent MP4 loops of up to six seconds. The showreel's loop is James's pick from 0:53 of the reel, a dusk road seen from above with a car passing, chosen because its brightness holds steady; the reel's opening shot pans away from the sun, so as a loop it darkened and then brightened again. They load only on hover or keyboard focus on a device with a fine pointer. They stop on exit, offscreen movement, opening a dialog, or hiding the page. Reduced-motion and data-saving preferences keep the original still image. Touch devices use static posters and tap-to-open projects.

The hero frame is 2:1 at every width, the shape the reel was shot in, so a 2:1 shot is never cropped; under 1000 pixels wide it sits full width below the headline. A hero loop must be 2:1 for that reason. The current one was shot at 2.39:1, so its 2:1 cut trims 8% from each side.

Loops are tagged with an sRGB transfer, which the script sets inside its filter graph (`setparams=color_trc=iec61966-2-1`) and then checks; ffmpeg lets the frames override a plain `-color_trc` option. Browsers on macOS show video tagged BT.709 about seven levels brighter than the matching still, so an untagged loop visibly brightens as it fades in over its still. The eleven loops made before this were retagged in place with `ffmpeg -c copy -bsf:v h264_metadata=transfer_characteristics=13`, which leaves every decoded frame unchanged.

When a preview or its still is replaced under the same name, change its `?v=` in `media.js` (in `data.js` for a card without a preview, and, for the reel still, the matching `src` in `index.html`), or browsers keep the cached older file.

The showreel, Krishnas, The Green, USPA Spring, Fila Fusion, Charlie Cheddar's, Bring It On Home to Me, No Looking Back, Not Ur Girl, Johnnie Walker, Don Julio, Vans, hate that i made you love me, The Eternal Sunshine Tour, Nah, Paralyzed by Hope, Moments, Studio 606, Dancing with the Devil, The Big Empty, and Simply Complicated have verified previews. The Krishnas loop and poster come from Peacock's official trailer (saved with yt-dlp), cropped above the title watermark burned into its lower left. Its still is the frame at 33.49 seconds, the first with no trace of the cross-dissolve from the prayer beads; the loop opens at 33.87 seconds, two frames before the cut to the title card, so it cannot start any later. Don Julio's loop is the spotlit rider alone, the first second of its earlier three-second preview, which crossed two cuts. Vans still crosses cuts: its film changes shot about every third of a second, so a clean loop needs a different stretch of it. King of the Con's still is James's screenshot of its trailer on IMDb, cropped clear of the discovery+ mark; it has no player because the trailer is only on IMDb. The Ariana Grande poster is James's pick from the behind-the-scenes video: the twirl in the fog at 4:09.17 (frame 5974), cut from the left edge of the 1080p web encode so the whole skirt stays in frame. Its loop, also his pick, opens on that frame, runs on as she drifts left, goes back to her standing still at 4:08.08, and comes forward to the poster again; it was cut with `--start 248.076 --seconds 1.834 --open-at 1.084 --crop 1782:1080:0:0`. The Eternal Sunshine Tour's loop is James's pick from the Peacock trailer its card plays (Entertainment Tonight's YouTube upload `5i9ijB3s0nk`, saved with yt-dlp): the diner moment at 1:00.16, cut with `--start 60.152 --seconds 0.85 --crop 1325:803:520:138`, which keeps the trailer's letterbox, its burned-in ET logo and its title text out of frame. That card's still is the loop's first frame, in place of James's earlier screenshot of the same scene. Nah's loop is his pick from its music video: pointing at the camera with the dancers behind him, cut from the 1080p web encode with `--start 62.0 --seconds 3.0 --crop 1782:1080:138:0`. Paralyzed by Hope's loop is his pick from the Netflix trailer its card plays (YouTube `36ZEt48kU7k`, saved with yt-dlp): the couch scene, cut with `--start 7.0 --seconds 2.9 --crop 1386:840:400:170`, which starts below the Netflix mark in the trailer's top right corner. On both cards the loop's first frame is now the still, on the card and in the project window; the earlier posters, `khalid-nah.webp` and `paralyzed-by-hope.webp`, are kept in the repository but no longer shown. Moments' loop is James's pick from its music video (YouTube `uudqRE1bdYY`, saved with yt-dlp; the picture is 1920x808 inside a 1016-line frame): the blue silhouette, cut with `--start 133.042 --seconds 2.542 --crop 1334:808:293:104 --reverse-first`, so it opens on the frame of his own still at 2:15.55 and runs back to the brighter start of the shot. The shot is dimming into a graphics transition at that frame, which is why the loop brightens and darkens. Studio 606's loop is James's pick from Lauten Audio's session film its card plays (YouTube `rx6Pf3LITbI`, saved with yt-dlp; 1920x1012): cut with `--start 387.588 --seconds 3.0 --crop 1670:1012:122:0 --open-at 1.792`, it opens on the frame of his own still at 6:29.39, Ilan laughing at the kit, and returns to it. Three more loops are James's picks, each saved from the YouTube video its card plays with yt-dlp. Dancing with the Devil (`jTiiD8L811w`, the official trailer) opens on the frame of his own still at 4.00 seconds, cut with `--start 1.076 --seconds 3.0 --crop 1584:960:138:0 --open-at 2.917`; the crop stops above the trailer's YouTube Originals mark, which sits at x 98 to 400, y 977 to 1025. The Big Empty (`pGUj6jV1UOc`) opens on the frame of his own still at 22:48.95, cut with `--start 1367.65 --seconds 3.0 --crop 1782:1080:69:0 --open-at 1.292`. Simply Complicated (`ZWTlL_w8cRA`) is Demi recording under a big warm light at 71:15.6, cut with `--start 4275.6 --seconds 1.8 --crop 1782:1080:69:0`; its first frame replaced his earlier close-up still. Not every source video can be downloaded publicly. A working YouTube or Vimeo embed does not necessarily provide an accessible source file. Available source clips and unavailable previews are documented in local verification records.

To prepare another clip from an approved local source, run `python3 scripts/media-boomerang.py /path/to/source.mp4 project-id --start 12`. Add `--seconds 2` when the shot is shorter than three seconds, so the loop never crosses a cut; the shortest allowed is half a second, which Fila Fusion's fast cuts need. The still is the loop's first frame, so start after any fade or dissolve; the showreel was cut from its 1080p web encode with `--start 53.428 --seconds 2.5 --width 1280 --crop 1608:804:156:138`. Add `--open-at` to open the loop partway into its clip, on a still in the middle of a movement: it plays from there to the end, back to the start, and forward again to the frame it opened on, so the loop rejoins its first frame without a held frame. Busy textures such as water spray compress poorly; `--crf 28` keeps such a loop near the size of the others (the default is 24). Register the generated MP4 and matching still in `media.js`. This utility requires ffmpeg, ffprobe, and cwebp; no account credentials are used. Keep source masters outside the public repository.

## Self-hosted video

The showreel, The Green, USPA Spring, Fila Fusion, Charlie Cheddar's, Bring It On Home to Me, No Looking Back, Not Ur Girl, Nah, and hate that i made you love me play from a public Google Cloud Storage bucket, `jmcshane-portfolio-media`, in the `somnora-dev-01` project. Anyone can fetch an object by its URL; the bucket's file list is not public.

Each file is a 1080p H.264 MP4 encoded from the 4K master with metadata removed:

`ffmpeg -i master.mp4 -vf scale=1920:-2:flags=lanczos -c:v libx264 -preset slow -crf 20 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -c:a aac -b:a 160k -map_metadata -1 -movflags +faststart name-1080p-v1.mp4`

Upload with a one-year cache, then set the entry's `video` in `data.js` with `hosted("name-1080p-v1.mp4")`:

`gcloud storage cp name-1080p-v1.mp4 gs://jmcshane-portfolio-media/films/ --content-type=video/mp4 --cache-control="public, max-age=31536000, immutable"`

Files are cached for a year, so a changed video needs a new name (`-v2`), never an overwrite. Nah and hate that i made you love me came from their official YouTube uploads (saved with yt-dlp and repackaged with `ffmpeg -c copy -movflags +faststart`, no re-encode), because their owners disabled playback outside YouTube. Masters and web encodes stay outside this repository.

## Provenance and project boundaries

Original credits and content provenance are preserved from prior portfolio sources and verified locally. Public App Store links and source repository links are not proof of physical-device or live-provider behavior.

The Obsidian project routing remains in `AGENTS.md` and `CLAUDE.md`. The existing vault-wide validation failures in unrelated projects are separate from this portfolio's mapping.
