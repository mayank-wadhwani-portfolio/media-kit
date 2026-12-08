# Mr. Hahakaar — Media Kit Revamp

This is a static, deployable website package for Mayank Wadhwani / Mr. Hahakaar. It is built from the existing media-kit site and keeps the original brand assets, collaborator credits, photo gallery, performance-video library link, enquiry form, manager WhatsApp and social profile links.

## What's changed

- Full-screen photographic opening screen with oversized name, tagline and playful sticker details.
- New **Tour** chapter for the first-ever India tour, **Baap Baap Hota Hai**, with a dedicated **Udaipur SOLD OUT** highlight.
- New **Features** chapter for newspaper clippings and Instagram articles/features.
- Existing sections retained: The comic, Watch, What he does, Stage credits / Shared the Stage, The proof photo gallery, and Booking.
- Top navigation now includes Tour, Features, The comic, What he does, Stage credits, The proof and Booking.
- Instagram and YouTube profile URLs are unchanged.
- Responsive mobile navigation, gallery filters, lightbox, dynamic collaborator cards and WhatsApp enquiry form.

## Important: media still needed

The Tour and Features areas are designed and ready, but the actual India-tour videos/photos and press material were not included with the request. The package therefore contains clearly marked drop-in slots rather than pretending generic assets are tour footage or press clippings. The Udaipur SOLD OUT highlight uses the existing `mayank-sold-out-room.jpg` image already in the media kit.

### Add tour photos

1. Copy the photographs into `assets/images/tour/`.
2. Open `tour-media.json`.
3. Add one object per photo in the `photos` array:

```json
{
  "src": "assets/images/tour/udaipur-crowd.jpg",
  "label": "UDAIPUR · SOLD OUT NIGHT",
  "caption": "The Udaipur show was sold out.",
  "alt": "Mayank Wadhwani performing at the sold-out Udaipur show"
}
```

### Add tour videos

For MP4 files, place them in `assets/videos/tour/` and add:

```json
{
  "title": "Udaipur crowd moment",
  "caption": "BAAP BAAP HOTA HAI · INDIA TOUR",
  "src": "assets/videos/tour/udaipur-crowd.mp4",
  "poster": "assets/images/tour/udaipur-crowd-poster.jpg"
}
```

For YouTube or Vimeo, provide an **embed URL** rather than a normal watch-page URL:

```json
{
  "title": "Tour recap",
  "caption": "BAAP BAAP HOTA HAI · INDIA TOUR",
  "embedUrl": "https://www.youtube.com/embed/VIDEO_ID"
}
```

### Add newspaper clippings

1. Put the clipping image in `assets/images/press/`.
2. Add the clipping to the `newspaper` array in `features.json`:

```json
{
  "image": "assets/images/press/publication-clipping.jpg",
  "publication": "Publication name",
  "headline": "Exact headline from the clipping",
  "date": "DD Month YYYY",
  "alt": "Newspaper feature about Mayank Wadhwani"
}
```

### Add Instagram features

1. Put the cover/screenshot in `assets/images/instagram-features/`.
2. Add an object to the `instagram` array in `features.json`:

```json
{
  "image": "assets/images/instagram-features/feature-cover.jpg",
  "account": "@publication_or_page",
  "title": "Feature headline or short description",
  "url": "https://www.instagram.com/p/ORIGINAL_POST_ID/",
  "alt": "Instagram feature post about Mayank Wadhwani"
}
```

Use original post URLs. The site opens Instagram features in a new tab.

## Existing links retained

- Instagram: https://www.instagram.com/mr.hahakaar/
- YouTube: https://www.youtube.com/@Mayank_Wadhwani
- Business email: business.mayankwadhwani@gmail.com
- Manager WhatsApp: +91 80790 28032
- Existing performance-video library: Google Drive folder link from the previous site.

## Preview locally

Open `index.html` in a browser. For the best test, use a local static server (for example, VS Code Live Server), since the Tour, Features and Shared the Stage sections load their JSON data using `fetch()`.

## Deploy to Cloudflare Pages

Upload the **contents of this folder** to the connected GitHub repository root. Keep `index.html`, `styles.css`, `script.js`, `collabs.json`, `tour-media.json`, `features.json` and `assets/` together at the root level. Cloudflare Pages can deploy this as a static site with no build command; set the output directory to `/` or `.` depending on the Cloudflare project configuration.

## Project files

- `index.html` — complete site layout and content
- `styles.css` — brand styling, responsive layout and interactions styling
- `script.js` — navigation, filters, media loading, lightbox and booking form
- `collabs.json` — existing Shared the Stage gallery data
- `tour-media.json` — tour photo and video entries
- `features.json` — press clipping and Instagram feature entries
- `admin.html` / `admin.js` — existing collaborator gallery admin workflow
- `assets/` — existing images, logo and folders for new tour/press media
