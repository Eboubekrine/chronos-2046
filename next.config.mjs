const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  {
    // Next injects inline bootstrap scripts; 'unsafe-inline' for scripts is the documented trade-off
    // (docs/11-SECURITY.md) until a nonce-based CSP is adopted. No third-party origins are allowed.
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''),
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  // T15 : l'optimiseur Next est actif (hébergement Vercel / `next start`, pas d'export statique :
  // docs/14-DEPLOYMENT.md). Les sources (public/images/*.png, 1376-1408 px de large) sont servies en
  // AVIF puis WebP à la largeur demandée. Si un export statique devenait nécessaire, remettre
  // `unoptimized: true` et référencer les .webp/.avif pré-générés par scripts/optimize-images.mjs
  // (voir docs/PERF.md). Les largeurs dépassant celle des sources (1408) ne sont jamais agrandies.
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 414, 640, 768, 1024, 1280, 1440],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

export default nextConfig
