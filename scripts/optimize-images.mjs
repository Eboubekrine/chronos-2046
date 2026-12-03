#!/usr/bin/env node
// Produit les sources d'images servies par l'optimiseur Next et leurs placeholders flous.
//
// Usage (depuis la racine du dépôt) :  node scripts/optimize-images.mjs <dossier-des-originaux>
//
// Les originaux PNG (1,6 à 2,1 Mo chacun) ne sont plus dans public/ : ils restent dans l'historique git
// (`git show 4b3003c:public/images/room-gaia.png > /tmp/originaux/room-gaia.png`). Le script :
//   1. écrit public/images/<nom>.webp, master WebP qualité 85 à la largeur native (90 à 245 Ko) ;
//      l'optimiseur Next (next.config.mjs, section images) en dérive AVIF/WebP à la largeur demandée ;
//   2. régénère lib/image-placeholders.ts : une miniature WebP de 16 px de large en data URL par image,
//      utilisée comme `blurDataURL` (environ 100 à 200 octets chacune).
//
// `sharp` n'est pas une dépendance directe : il est présent de façon transitive via Next.
import { createRequire } from 'node:module'
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname, basename, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'public', 'images')
const srcDir = process.argv[2]
if (!srcDir) {
  console.error('Usage : node scripts/optimize-images.mjs <dossier-des-originaux>')
  process.exit(1)
}
const MASTER = { quality: 85, effort: 6 }
const PLACEHOLDER_WIDTH = 16

async function loadSharp() {
  try {
    return (await import('sharp')).default
  } catch {
    const pnpm = join(root, 'node_modules', '.pnpm')
    const hit = existsSync(pnpm) && readdirSync(pnpm).find((d) => d.startsWith('sharp@'))
    if (!hit) throw new Error('sharp introuvable : utiliser `npx --yes -p sharp node scripts/optimize-images.mjs`')
    return createRequire(import.meta.url)(join(pnpm, hit, 'node_modules', 'sharp'))
  }
}

const kb = (n) => (n / 1024).toFixed(1).padStart(8) + ' Ko'
const sharp = await loadSharp()
const sources = readdirSync(srcDir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort()
const placeholders = {}
for (const file of sources) {
  const name = basename(file, extname(file))
  const src = readFileSync(join(srcDir, file))
  const meta = await sharp(src).metadata()
  const master = await sharp(src).webp(MASTER).toBuffer()
  writeFileSync(join(out, `${name}.webp`), master)
  const tiny = await sharp(src).resize({ width: PLACEHOLDER_WIDTH }).webp({ quality: 40 }).toBuffer()
  placeholders[`/images/${name}.webp`] = `data:image/webp;base64,${tiny.toString('base64')}`
  console.log(`${file.padEnd(26)} ${meta.width}x${meta.height} ${kb(src.length)} -> webp ${kb(master.length)}, placeholder ${tiny.length} o`)
}

const body = Object.entries(placeholders)
  .map(([k, v]) => `  '${k}':\n    '${v}',`)
  .join('\n')
writeFileSync(
  join(root, 'lib', 'image-placeholders.ts'),
  `// Généré par scripts/optimize-images.mjs : ne pas modifier à la main.
// Miniatures WebP de ${PLACEHOLDER_WIDTH} px de large servant de placeholder flou (next/image \`blurDataURL\`).
export const IMAGE_PLACEHOLDERS: Readonly<Record<string, string>> = {
${body}
}

/** Propriétés next/image d'un placeholder flou, ou aucune si l'image n'en a pas. */
export function blurProps(src: string): { placeholder: 'blur'; blurDataURL: string } | Record<string, never> {
  const blurDataURL = IMAGE_PLACEHOLDERS[src]
  return blurDataURL ? { placeholder: 'blur', blurDataURL } : {}
}
`,
)
console.log(`\n${sources.length} images ; lib/image-placeholders.ts régénéré.`)
