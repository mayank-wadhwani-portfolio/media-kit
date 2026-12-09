# Mr. Hahakaar — Media Kit

A static website for Mayank Wadhwani, built for Cloudflare Pages / static hosting.

## Upload to GitHub

1. Extract the ZIP.
2. Open the extracted folder.
3. Upload **all files and folders inside it** to the root of the existing repository.
4. Replace the previous files when GitHub asks, then commit to `main`.
5. Let Cloudflare Pages finish its next deployment.

Keep `index.html`, `styles.css`, `script.js`, `collabs.json`, `features.json`, `tour-media.json`, `admin.html`, `admin.js`, `_headers`, and the `assets/` folder at the repository root. Do not upload the ZIP as a single file and do not place everything inside another nested folder.

## What was fixed in this package

- The hero's orange approval sticker is now constrained to its own text width; it cannot stretch into a banner.
- Newspaper clippings are bundled as JPEG images for wider static-host compatibility.
- Newspaper clippings are part of the page HTML, so they do not depend on a secondary JSON fetch to appear.
- Tour clips use native MP4 sources, a poster-first cover, visible play button, and a direct-open fallback link.
- Tour videos were remuxed with fast-start metadata and AAC-LC audio for more reliable browser playback.
- The three empty photo slots have been replaced with one compact note. Tour photographs can be added later.
- All original website sections, stage-credit gallery, booking form, Instagram link, and YouTube link are retained.

## Tour videos

The two videos are stored here:

- `assets/videos/tour/baap-baap-hota-hai-tour-clip-01.mp4`
- `assets/videos/tour/baap-baap-hota-hai-tour-clip-02.mp4`

Their visible poster images are in `assets/images/tour-posters/`.

To add tour photos later, place JPG/PNG/WebP images in `assets/images/tour/` and add matching cards to the `tour-photo-grid` in `index.html`.

## Newspaper press files

The seven press scans are in `assets/images/press/`. They are JPGs, displayed directly from `index.html`. Clicking a clipping opens the full-size image in the page lightbox.

## Contact details

- Business email: `business.mayankwadhwani@gmail.com`
- Manager WhatsApp: `+91 80790 28032`
- Instagram: `https://www.instagram.com/mr.hahakaar/`
- YouTube: `https://www.youtube.com/@Mayank_Wadhwani`

## Preview

Run a local static server from this folder and open `index.html`. For example:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/`.


## V5 playback and hero adjustment

- Removed the orange approval sticker from the hero so it no longer covers the tagline. The full-bleed stage image and headline remain.
- Tour videos now use visible native HTML5 controls instead of a custom JavaScript poster-to-player swap.
- Both MP4 files are included in `assets/videos/tour/` and use H.264 video with AAC-LC audio.
- Keep both MP4 files in the GitHub repository at exactly these paths; without the actual MP4 files, the page can show a poster but cannot play a video.
- If using GitHub's web uploader, upload the entire `assets/videos/tour/` directory and confirm the two `.mp4` files appear in the repository after committing.
