CLOUDFLARE VIDEO PLAYBACK FIX

Upload these four files to the ROOT of the GitHub repository, alongside index.html:
- index.html (replaces the current index.html; video URL uses the exact filename the user specified)
- worker.js (adds HTTP byte-range responses for HTML5 video)
- wrangler.jsonc (publishes root assets and routes /assets/videos/* through the Worker)
- .assetsignore (keeps Worker/config files out of public static assets)

Your MP4 must exist in the repository at exactly:
assets/videos/tour/baap-baap-hota-hai-tour-clip-01.mp4

Then commit to the production branch connected to Cloudflare Workers Builds.
In Cloudflare Workers Builds, the deploy command should be:
npx wrangler deploy

For a plain HTML site, leave the build command blank and use the repository root as the root directory.
After deployment, test:
https://YOUR-WORKER-DOMAIN/assets/videos/tour/baap-baap-hota-hai-tour-clip-01.mp4

Note: this pack assumes the first video filename in GitHub is exactly
baap-baap-hota-hai-tour-clip-01.mp4 (without the faststart-v2 suffix).
