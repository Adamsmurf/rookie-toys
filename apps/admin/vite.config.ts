import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import type { IncomingMessage } from 'node:http'

// The site stores the collection as two files: the core fields (what the
// gallery reads) in toys.json, and the prose (what only a toy's own page
// reads) in toy-details.json. The editor edits merged objects and this API
// splits them back apart on save — writing prose into toys.json, as an
// earlier version did, would save fields the site never reads.
const toysDataPath = path.resolve(import.meta.dirname, '../web/src/data/toys.json')
const toyDetailsPath = path.resolve(import.meta.dirname, '../web/src/data/toy-details.json')
const toysImageDir = path.resolve(import.meta.dirname, '../web/public/toys')

/** The fields toys.json holds; everything else in an edited toy is prose. */
const CORE_FIELDS: Record<string, true> = {
  id: true,
  franchise: true,
  character: true,
  year: true,
  toyInfo: true,
  maker: true,
  toyLine: true,
  region: true,
  rawPriceUsd: true,
  priceBasis: true,
  rawMedian: true,
  rawSales: true,
  rawMedianFromRange: true,
  image: true,
  extraImages: true,
  noToyReason: true,
  mediaRank: true,
  revenueBillions: true,
  categories: true,
  note: true,
  noteKind: true,
  released: true,
}

/** An edited toy, as the editor sends it: any mix of core and prose fields. */
type EditableToy = Record<string, unknown>

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf-8')))
      } catch (err) {
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

function toysApi(): Plugin {
  return {
    name: 'toys-api',
    configureServer(server) {
      server.middlewares.use('/api/cards', async (req, res) => {
        if (req.method === 'GET') {
          // The editor works on merged objects: core fields plus the prose
          // for the same toy. Older entries predate some fields, so fill
          // them in rather than crash on them.
          const toys: EditableToy[] = JSON.parse(await readFile(toysDataPath, 'utf-8'))
          const details: Record<string, EditableToy> = JSON.parse(
            await readFile(toyDetailsPath, 'utf-8'),
          )
          const merged = toys.map((t) => ({
            estimatedValue: '',
            description: '',
            funFacts: [],
            gradedPrices: [],
            sources: [],
            ...(typeof t.id === 'string' ? details[t.id] : {}),
            ...t,
          }))
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(merged))
          return
        }

        if (req.method === 'PUT') {
          try {
            const parsed = await readJsonBody(req)
            if (!Array.isArray(parsed)) throw new Error('Expected an array of toys')
            const incoming = parsed as EditableToy[]
            const core: EditableToy[] = []
            const prose: Record<string, EditableToy> = {}
            for (const toy of incoming) {
              const t: EditableToy = {}
              const d: EditableToy = {}
              for (const [key, value] of Object.entries(toy)) {
                if (CORE_FIELDS[key]) t[key] = value
                else d[key] = value
              }
              core.push(t)
              if (typeof toy.id === 'string') prose[toy.id] = d
            }
            await writeFile(toysDataPath, JSON.stringify(core, null, 2) + '\n')
            await writeFile(toyDetailsPath, JSON.stringify(prose, null, 2) + '\n')
            res.statusCode = 200
            res.end(JSON.stringify({ ok: true }))
          } catch {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: 'Invalid JSON' }))
          }
          return
        }

        res.statusCode = 405
        res.end('Method not allowed')
      })

      server.middlewares.use('/api/upload-image', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end('Method not allowed')
          return
        }

        try {
          const { filename, dataUrl } = (await readJsonBody(req)) as {
            filename?: unknown
            dataUrl?: unknown
          }
          const match =
            typeof dataUrl === 'string' ? /^data:(image\/\w+);base64,(.+)$/.exec(dataUrl) : null
          if (!match) throw new Error('Invalid image data')

          const ext = match[1].split('/')[1].replace('jpeg', 'jpg')
          const safeBase =
            typeof filename === 'string'
              ? path
                  .basename(filename, path.extname(filename))
                  .toLowerCase()
                  .replace(/[^a-z0-9-]+/g, '-')
                  .replace(/^-+|-+$/g, '')
              : ''
          const savedName = `${safeBase || 'toy'}-${Date.now()}.${ext}`

          await mkdir(toysImageDir, { recursive: true })
          await writeFile(path.join(toysImageDir, savedName), Buffer.from(match[2], 'base64'))

          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true, filename: savedName }))
        } catch {
          res.statusCode = 400
          res.end(JSON.stringify({ ok: false, error: 'Upload failed' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), toysApi()],
})
