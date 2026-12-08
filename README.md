# Mr. Hahakaar — Media Kit

A static, GitHub / Cloudflare Pages-ready website for Mayank Wadhwani. This bundle contains the complete site at the ZIP root, including its assets and the two tour videos supplied for this upload.

## This upload includes

- Full-screen, image-first opening screen and larger navigation typography.
- Tour section for the first-ever India tour, **Baap Baap Hota Hai**, including the Udaipur **SOLD OUT** highlight.
- Two locally hosted MP4 videos in the Tour section, with poster thumbnails and native playback controls.
- Tour photo area kept intentionally ready for the photo upload planned next. It shows a short “photo drop is next” message instead of empty photo cards.
- Newspaper-only Features / press wall with the seven supplied newspaper clippings. Instagram article feature cards are removed. Instagram and YouTube profile links remain in the header and footer.
- Existing sections retained: The comic, What he does, Stage credits / Shared the Stage, The proof photo gallery, Watch and Booking.
- Existing images, collaborator data, enquiry form, manager WhatsApp and business email.

## Tour videos included

1. `assets/videos/tour/baap-baap-hota-hai-tour-clip-01.mp4` — “A moment before the show” (80 seconds).
2. `assets/videos/tour/baap-baap-hota-hai-tour-clip-02.mp4` — “A room full of lights” (21 seconds).

Video metadata and local paths are stored in `tour-media.json`. The videos are bundled in the ZIP; the browser plays them directly from the site after deployment.

## Add tour photos later

When the photos are ready:

1. Copy them into `assets/images/tour/`.
2. Edit `tour-media.json` and add one item per photo in the `photos` array, for example:

```json
{
  "src": "assets/images/tour/udaipur-crowd.jpg",
  "label": "UDAIPUR · SOLD OUT NIGHT",
  "caption": "The Udaipur show was sold out.",
  "alt": "Mayank Wadhwani performing at the sold-out Udaipur show"
}
```

The photo grid will automatically replace the temporary note once at least one photo is added. Keep the existing `videos` array intact.

## Project files

- `index.html` — page layout and content.
- `styles.css` — visual identity, responsive layout and media styling.
- `script.js` — navigation, gallery/lightbox, Tour and Features media loading, and booking form.
- `tour-media.json` — Tour photo and video entries.
- `features.json` — seven newspaper clippings.
- `collabs.json` — Shared the Stage gallery.
- `assets/` — all site images, newspaper clippings, video posters and MP4 files.
- `admin.html` / `admin.js` — existing collaborator gallery workflow.

## Upload to GitHub (important)

**Do not commit this ZIP as a single file.** GitHub Pages / Cloudflare Pages need the website files extracted into the repository.

1. Download and extract this ZIP on your computer.
2. Open the extracted folder. Its top level should show `index.html`, `styles.css`, `script.js`, `tour-media.json`, `features.json`, `collabs.json` and `assets/`.
3. Upload the *contents* of that folder to the root of the existing GitHub repository, preserving the `assets/` folder structure. Replace the old site files when GitHub asks.
4. Commit the changes to the deployment branch (usually `main`).
5. Cloudflare Pages should redeploy automatically.

The two MP4s are under GitHub's 25 MB per-file browser-upload limit. Upload both MP4 files together with the rest of the site assets.

## Existing links retained

- Instagram: https://www.instagram.com/mr.hahakaar/
- YouTube: https://www.youtube.com/@Mayank_Wadhwani
- Business email: business.mayankwadhwani@gmail.com
- Manager WhatsApp: +91 80790 28032
- Existing performance-video library: the Google Drive folder link already present in the website.

## Preview locally

Use VS Code Live Server or another local static server to preview the site. JSON-powered galleries use `fetch()` and may not load when opening `index.html` directly as a `file://` URL.
