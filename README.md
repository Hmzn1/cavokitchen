# CAVO Kitchen

React + Vite frontend and Express API for CAVO, a home kitchen design-and-build brand.

## Run locally

```bash
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`; the API runs at `http://localhost:3001`.

## Publish

```bash
npm run build
```

Before building for production, copy `client/.env.example` to `client/.env.production` and set `VITE_SITE_URL` to your domain (no trailing slash). It fills the canonical URL, Open Graph tags, JSON-LD, `sitemap.xml` and `robots.txt`. Zips and original video exports in `client/public/` are stripped from `dist`.

Deploy the generated `client/dist` folder to any static host (Netlify, Vercel, Cloudflare Pages). The site links to WhatsApp, Instagram and Facebook for contact and does not call the API, so the Express server is not needed in production.

## Add a video

Copy the `.mp4` into `client/public/reviews/` as `review-05.mp4` (and so on), then add its path to the `reviews` array in `client/src/App.jsx`.

Before uploading a new video, shrink it with `bash scripts/compress-review-videos.sh <originals> <out>` (720p, faststart), and make a poster for it: a 432x768 WebP in `client/public/posters/` with the same number (`review-19.webp`). The site loads the posters from there and only downloads a video when someone taps play.

The Express API (`POST /api/consultations`) is not used by the site yet; it only logs inquiries and stores nothing.
