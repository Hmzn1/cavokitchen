import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

// Fills __SITE_URL__ in index.html, injects VideoObject JSON-LD, emits robots.txt + sitemap.xml.
// Set VITE_SITE_URL (e.g. https://cavokitchen.com) in client/.env.production once the domain is bought.
function seo(siteUrl, mediaUrl) {
  const reviewsDir = path.resolve('public/reviews');
  // Posters (in git) stand in for the mp4s, which live on R2 and are not in the repo.
  const videos = () => fs.readdirSync(reviewsDir).filter((f) => f.endsWith('.jpg')).map((f) => f.replace('.jpg', '.mp4')).sort();
  return {
    name: 'cavo-seo',
    transformIndexHtml(html) {
      const nodes = videos().map((f, i) => ({
        '@type': 'VideoObject',
        name: `CAVO custom kitchen customer video ${i + 1}`,
        description: 'A CAVO client shares their custom kitchen design and installation experience in New Cairo, Egypt.',
        thumbnailUrl: `${mediaUrl}/reviews/${f.replace('.mp4', '.jpg')}`,
        contentUrl: `${mediaUrl}/reviews/${f}`,
        uploadDate: fs.statSync(path.join(reviewsDir, f.replace('.mp4', '.jpg'))).mtime.toISOString(),
      }));
      const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes })}</script>`;
      return html.replace('</head>', `${ld}\n  </head>`).replaceAll('__SITE_URL__', siteUrl);
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n` });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${siteUrl}/</loc><changefreq>monthly</changefreq><priority>1.0</priority></url>\n</urlset>\n`,
      });
    },
    // Keep raw footage (zips, original exports) in public/ for you, but out of the deployed site.
    closeBundle() {
      const out = path.resolve('dist');
      if (!fs.existsSync(out)) return;
      if (mediaUrl !== siteUrl) fs.rmSync(path.join(out, 'reviews'), { recursive: true, force: true }); // served from R2
      for (const f of fs.readdirSync(out)) if (/\.zip$|^17-9\.mp4$|^0601\(1\) edited\.mp4$/.test(f)) fs.rmSync(path.join(out, f));
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = (env.VITE_SITE_URL || 'https://YOUR-DOMAIN.com').replace(/\/$/, '');
  const mediaUrl = (env.VITE_MEDIA_URL || siteUrl).replace(/\/$/, '');
  if (mode === 'production' && siteUrl.includes('YOUR-DOMAIN')) console.warn('\n[seo] VITE_SITE_URL is not set: canonical/sitemap use https://YOUR-DOMAIN.com\n');
  return { plugins: [react(), seo(siteUrl, mediaUrl)], server: { proxy: { '/api': 'http://localhost:3001' } } };
});
