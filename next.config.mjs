function origin(value) {
  if (!value) return ''
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.origin : ''
  } catch { return '' }
}

const communityOrigin = origin(process.env.NEXT_PUBLIC_CHRONOS_API_BASE_URL)
const firebaseEnabled = Boolean(process.env.NEXT_PUBLIC_FIREBASE_APP_ID)
// Hôtes réellement utilisés par le SDK Firebase 13 (vérifiés dans node_modules et en navigateur, docs/RELEASE-READINESS.md) :
// échange App Check = content-firebaseappcheck.googleapis.com ; reCAPTCHA (v3 ou Enterprise) = www.google.com/recaptcha/
// (script api.js | enterprise.js, iframe, XHR) et www.gstatic.com/recaptcha/. Chemins restreints, aucun hôte entier.
const connectSources = ["'self'", communityOrigin, ...(firebaseEnabled ? ['https://identitytoolkit.googleapis.com', 'https://securetoken.googleapis.com', 'https://content-firebaseappcheck.googleapis.com', 'https://www.google.com/recaptcha/'] : [])].filter(Boolean)
const scriptSources = ["'self'", "'unsafe-inline'", ...(process.env.NODE_ENV === 'development' ? ["'unsafe-eval'"] : []), ...(firebaseEnabled ? ['https://www.google.com/recaptcha/', 'https://www.gstatic.com/recaptcha/'] : [])]

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  {
    // Next injects inline bootstrap scripts; 'unsafe-inline' for scripts is the documented trade-off
    // (docs/11-SECURITY.md) until a nonce-based CSP is adopted. No third-party origins are allowed.
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      `script-src ${scriptSources.join(' ')}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      `connect-src ${connectSources.join(' ')}`,
      ...(firebaseEnabled ? ["frame-src https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/"] : []),
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next 16.4 active le CLI TypeScript par défaut. Sous Node 24, son processus
  // détaché peut terminer avant que `--showConfig` ait vidé stdout, ce qui fait
  // échouer le build webpack alors que `tsc --noEmit` est vert. L'API du
  // TypeScript 5.7.3 verrouillé fournit le même contrôle sans ce défaut.
  experimental: {
    useTypeScriptCli: false,
    // Le worker webpack masque ses diagnostics et peut être bloqué dans les
    // environnements CI/sandbox. Le build reste parallèle au niveau webpack.
    webpackBuildWorker: false,
  },
  // T15 : l'optimiseur Next est actif (hébergement Vercel / `next start`, pas d'export statique :
  // docs/14-DEPLOYMENT.md). Les sources (public/images/*.webp, masters qualité 85 de 1376-1408 px,
  // 25 à 245 Ko, produits par scripts/optimize-images.mjs) sont servies en AVIF puis WebP à la largeur
  // demandée, avec un placeholder flou (lib/image-placeholders.ts). Les largeurs dépassant celle des
  // sources (1408) ne sont jamais agrandies. Voir docs/PERF.md § 9.
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 414, 640, 768, 1024, 1280, 1440],
    // 65 : héros assombris par un filtre (brightness 0,4–0,7), artefacts invisibles ; 75 : valeur par défaut.
    qualities: [65, 75],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Sources publiques des images (non versionnées) : 30 jours + revalidation en arrière-plan. Sans en-tête,
      // Vercel servait l'image optimisée avec `max-age=0, must-revalidate` (mesuré le 2026-12-03, docs/PERF.md § 9) :
      // le navigateur revalidait chaque image à chaque visite. L'optimiseur reprend ce max-age.
      {
        source: '/images/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }],
      },
      // Textures du globe (WebP optimisés, non versionnés) : même politique de cache que les images.
      {
        source: '/textures/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }],
      },
      // Vidéo de présentation et son affiche : même politique (fichiers chargés seulement à la demande).
      {
        source: '/videos/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }],
      },
    ]
  },
}

export default nextConfig
