// Generates the gallery thumbnails.
//
// The gallery tile loads toys/thumbs/<name>.webp (480x672) and the toy's own
// page loads the full file; the swap is made in the markup, not stored twice.
// This is the cross-platform stand-in for the macOS pipeline's reprocess
// step: mounted, not cropped — like the tile rule says, toys are padded into
// the 5:7 frame on the page's dark background rather than cut to fill it.
//
// Runs before every dev and build (see package.json). Idempotent: regenerates
// every thumb from the current images.
import sharp from 'sharp'
import { readdirSync, mkdirSync } from 'node:fs'
import { join, dirname, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const srcDir = join(here, '..', 'public', 'toys')
const outDir = join(srcDir, 'thumbs')
mkdirSync(outDir, { recursive: true })

const files = readdirSync(srcDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
let made = 0
for (const f of files) {
  const out = join(outDir, f.replace(extname(f), '') + '.webp')
  await sharp(join(srcDir, f))
    .resize(480, 672, { fit: 'contain', background: '#101013' })
    .webp({ quality: 78 })
    .toFile(out)
  made++
}
console.log(`thumbs: ${made} generated from ${files.length} image(s)`)
