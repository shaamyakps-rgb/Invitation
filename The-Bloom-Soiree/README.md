# The Bloom Soirée

A static, mobile-first invitation. All event content, media paths, labels and placeholders are in `config.js`. The illustration and decorative placeholders are included. No personal photos or music are bundled.

## Preview

From this folder, run

```sh
python -m http.server 8000
```

Open http://localhost:8000 in your browser. Tap **Open Invitation** to enter. The sound control becomes available when an audio file is configured. Stop the server with Ctrl+C.

## Personalize

Edit `config.js` to add the parents’ names, venue name and address, and the evening’s programme. Empty fields display placeholders. Set `endsAt` only if the end time is known. Keep the timezone offset in ISO dates.

Add prepared images to `images/` and set the corresponding paths in `photos.portrait` and `photos.memories`. Add descriptive alt text and adjust `position` (for example, `"50% 35%"`) to keep the subject visible in the crop. Gallery entries can be added or removed.

Optional files include a permitted audio track and a video. Put them in a `media/` folder and set `audio.src` and `video.src`. Set `video.poster` if desired. The video section stays hidden when its path is empty. Music starts only after the opening tap and is controlled by the sound button. Browser playback restrictions can still prevent playback.

## Prepare private photos

Keep originals outside this folder. Install Pillow with `python -m pip install Pillow`, then run a command like

```sh
python tools/prepare-photos.py "path/to/original.jpg" images/portrait.webp --portrait --focus 0.5 0.4
python tools/prepare-photos.py "path/to/another.jpg" images/memory-1.webp
```

The tool applies EXIF orientation, optionally crops to 4:5, limits dimensions to 1600 pixels, compresses to WebP and checks that common metadata fields are absent. Inspect the result at phone width before publishing. The `--focus` values control crop centering from 0 to 1. Use only the prepared files in the published folder. The tool does not process video metadata.

## Deploy

1. Set `siteUrl` in `config.js` to the final public URL, including any repository path, without a trailing slash.
2. Run `node tools/prepare-site.cjs` to update the static page title and social preview metadata. The preview is the included decorative `art/preview.png`. Run this again after changing the title, tagline, preview path or URL.
3. On Netlify, drag the folder containing `index.html` into the manual deploy area. No build command is required. For GitHub Pages, place the folder contents in your repository’s publishing directory and enable Pages for that branch and directory in repository settings.
4. Open the published URL on a phone and check the opening, crops, sound, calendar download and sharing.

The page includes noindex/nofollow and a blocking `robots.txt`. These are crawler hints and do not restrict access. Anyone with the public link can view the page and its files. Use a hosting access-control feature if the invitation must be private. Do not publish originals, private filenames or unreviewed media. Link previews use the decorative image only.

## Included files

- `index.html`, `style.css`, `app.js`, `config.js` — page and behavior
- `art/` — original decorative SVG illustrations and social preview
- `fonts/` — locally hosted fonts and their licenses
- `images/` — destination for prepared photos
- `tools/` — optional photo and metadata preparation scripts
- `robots.txt` — crawler exclusion
