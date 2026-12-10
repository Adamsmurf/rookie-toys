import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from 'react'

interface Source {
  label: string
  url: string
}

type Category = 'media' | 'rookies'

const CATEGORY_LABELS: Record<Category, string> = {
  media: 'Media Franchises',
  rookies: 'Rookies',
}

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[]

const REGIONS = ['US', 'JP', 'EU', 'AU'] as const

type Region = (typeof REGIONS)[number]

/**
 * One toy, merged: the core fields the gallery reads, plus the prose fields
 * that only the toy's own page reads. The save endpoint splits them back
 * apart (see vite.config.ts).
 */
interface Toy {
  id: string
  franchise: string
  character: string
  year: number
  toyInfo: string
  maker: string
  toyLine: string
  region: Region
  description: string
  funFacts: string[]
  estimatedValue: string
  rawPriceUsd: string
  priceBasis: string
  image: string
  noToyReason: string
  /** Which tabs this toy appears in. A toy with none is invisible on the site. */
  categories: Category[]
  mediaRank: number | null
  revenueBillions: number | null
  note: string
  sources: Source[]
  imagePreview?: string
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error'

const fieldStyle: CSSProperties = {
  display: 'block',
  width: '100%',
  padding: '0.5rem',
  marginTop: '0.25rem',
  boxSizing: 'border-box',
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function blankToy(): Toy {
  return {
    id: '',
    franchise: '',
    character: '',
    year: new Date().getFullYear(),
    toyInfo: '',
    maker: '',
    toyLine: '',
    region: 'US',
    description: '',
    funFacts: [],
    estimatedValue: '',
    rawPriceUsd: '',
    priceBasis: 'none',
    image: '',
    noToyReason: '',
    categories: ['rookies'],
    mediaRank: null,
    revenueBillions: null,
    note: '',
    sources: [],
  }
}

export default function App() {
  const [toys, setToys] = useState<Toy[] | null>(null)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch('/api/cards')
      .then((res) => res.json())
      // Older entries predate some fields, so fill them in rather than crash on them.
      .then((loaded: Toy[]) =>
        setToys(
          loaded.map((toy) => ({
            ...toy,
            sources: toy.sources ?? [],
            categories: toy.categories ?? [],
            funFacts: toy.funFacts ?? [],
            region: toy.region ?? 'US',
            maker: toy.maker ?? '',
            toyLine: toy.toyLine ?? '',
          })),
        ),
      )
  }, [])

  function updateEditingToy(patch: Partial<Toy>) {
    if (toys === null || editingIndex === null) return
    setToys(toys.map((toy, i) => (i === editingIndex ? { ...toy, ...patch } : toy)))
    setSaveState('idle')
  }

  function handleAddToy() {
    if (toys === null) return
    setToys([...toys, blankToy()])
    setEditingIndex(toys.length)
  }

  function handleDeleteToy(index: number) {
    if (toys === null) return
    setToys(toys.filter((_, i) => i !== index))
    if (editingIndex === index) setEditingIndex(null)
    setSaveState('idle')
  }

  function updateFact(index: number, value: string) {
    if (!editingToy) return
    const funFacts = editingToy.funFacts.map((fact, i) => (i === index ? value : fact))
    updateEditingToy({ funFacts })
  }

  function addFact() {
    if (!editingToy) return
    updateEditingToy({ funFacts: [...editingToy.funFacts, ''] })
  }

  function removeFact(index: number) {
    if (!editingToy) return
    updateEditingToy({ funFacts: editingToy.funFacts.filter((_, i) => i !== index) })
  }

  function updateSource(index: number, patch: Partial<Source>) {
    if (!editingToy) return
    const sources = editingToy.sources.map((source, i) => (i === index ? { ...source, ...patch } : source))
    updateEditingToy({ sources })
  }

  function addSource() {
    if (!editingToy) return
    updateEditingToy({ sources: [...editingToy.sources, { label: '', url: '' }] })
  }

  function removeSource(index: number) {
    if (!editingToy) return
    updateEditingToy({ sources: editingToy.sources.filter((_, i) => i !== index) })
  }

  function handleImageChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async () => {
      const dataUrl = reader.result as string
      updateEditingToy({ imagePreview: dataUrl })

      const res = await fetch('/api/upload-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      })
      const result = await res.json()
      if (result.ok) {
        updateEditingToy({ image: result.filename })
      }
    }
    reader.readAsDataURL(file)
  }

  async function handleSaveAll() {
    if (toys === null) return
    setSaveState('saving')

    const usedIds = new Set(toys.map((t) => t.id).filter(Boolean))
    const finalToys = toys.map((toy) => {
      if (toy.id) return toy
      let base = slugify(toy.character) || 'toy'
      let id = base
      let n = 2
      while (usedIds.has(id)) {
        id = `${base}-${n}`
        n++
      }
      usedIds.add(id)
      return { ...toy, id }
    })

    const cleanToys = finalToys.map(({ imagePreview: _imagePreview, ...rest }) => rest)

    try {
      const res = await fetch('/api/cards', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cleanToys),
      })
      if (!res.ok) throw new Error('Save failed')
      setToys(finalToys)
      setSaveState('saved')
    } catch {
      setSaveState('error')
    }
  }

  if (toys === null) {
    return (
      <main style={{ padding: '2rem' }}>
        <p>Loading...</p>
      </main>
    )
  }

  const editingToy = editingIndex !== null ? toys[editingIndex] : null

  return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '2rem', textAlign: 'left' }}>
      <h1>Toy Database Editor</h1>
      <p>Add, edit, or remove toys. Click Save All Changes when you're done.</p>

      <div style={{ marginTop: '1.5rem' }}>
        {toys.map((toy, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.75rem',
              border: '1px solid #444',
              borderRadius: 8,
              marginBottom: '0.5rem',
            }}
          >
            <div>
              <strong>{toy.character || '(unnamed toy)'}</strong>
              <div style={{ fontSize: '0.85rem', opacity: 0.75 }}>
                {toy.franchise || 'No franchise'} · {toy.year}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => setEditingIndex(index)}>Edit</button>
              <button onClick={() => handleDeleteToy(index)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <button onClick={handleAddToy} style={{ marginTop: '0.5rem' }}>
        + Add New Toy
      </button>

      {editingToy && (
        <div style={{ marginTop: '2rem', padding: '1rem', border: '1px solid #444', borderRadius: 8 }}>
          <h2>Editing: {editingToy.character || '(unnamed toy)'}</h2>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            Franchise
            <input
              type="text"
              placeholder="e.g. Transformers"
              value={editingToy.franchise}
              onChange={(e) => updateEditingToy({ franchise: e.target.value })}
              style={fieldStyle}
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            Character
            <input
              type="text"
              placeholder="e.g. Optimus Prime"
              value={editingToy.character}
              onChange={(e) => updateEditingToy({ character: e.target.value })}
              style={fieldStyle}
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            Year
            <input
              type="number"
              value={editingToy.year}
              onChange={(e) => updateEditingToy({ year: Number(e.target.value) })}
              style={fieldStyle}
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            Maker
            <input
              type="text"
              placeholder="e.g. Hasbro"
              value={editingToy.maker}
              onChange={(e) => updateEditingToy({ maker: e.target.value })}
              style={fieldStyle}
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            Toy line
            <input
              type="text"
              placeholder="e.g. Transformers G1"
              value={editingToy.toyLine}
              onChange={(e) => updateEditingToy({ toyLine: e.target.value })}
              style={fieldStyle}
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            Region
            <select
              value={editingToy.region}
              onChange={(e) => updateEditingToy({ region: e.target.value as Region })}
              style={fieldStyle}
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            Toy identifier (line, market, variant — the sentence the grid shows)
            <input
              type="text"
              placeholder="e.g. Hasbro Transformers G1 Optimus Prime (US)"
              value={editingToy.toyInfo}
              onChange={(e) => updateEditingToy({ toyInfo: e.target.value })}
              style={fieldStyle}
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            History / Description
            <textarea
              value={editingToy.description}
              onChange={(e) => updateEditingToy({ description: e.target.value })}
              rows={4}
              style={fieldStyle}
            />
          </label>

          <div style={{ marginTop: '1rem' }}>
            <strong>Why It Matters (mini factfile)</strong>
            {editingToy.funFacts.map((fact, index) => (
              <div key={index} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="A short, interesting fact about this toy"
                  value={fact}
                  onChange={(e) => updateFact(index, e.target.value)}
                  style={{ ...fieldStyle, marginTop: 0, flex: 1 }}
                />
                <button onClick={() => removeFact(index)} aria-label="Remove fact">
                  Remove
                </button>
              </div>
            ))}
            <button onClick={addFact} style={{ marginTop: '0.75rem' }}>
              + Add fact
            </button>
          </div>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            Estimated Value
            <input
              type="text"
              placeholder="e.g. $20 – $300+"
              value={editingToy.estimatedValue}
              onChange={(e) => updateEditingToy({ estimatedValue: e.target.value })}
              style={fieldStyle}
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            Open question / note (leave noteKind out by leaving this an open question; prefix
            explained in the method page)
            <textarea
              placeholder="e.g. Exact 1992 retail dates are unconfirmed."
              value={editingToy.note}
              onChange={(e) => updateEditingToy({ note: e.target.value })}
              rows={3}
              style={fieldStyle}
            />
          </label>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            No toy was ever released? Explain why (leave blank if a toy exists)
            <textarea
              placeholder="e.g. The character only ever appeared on packaging, never as a figure."
              value={editingToy.noToyReason}
              onChange={(e) => updateEditingToy({ noToyReason: e.target.value })}
              rows={3}
              style={fieldStyle}
            />
          </label>

          <div style={{ marginTop: '1rem' }}>
            <strong>Lists</strong>
            <p style={{ fontSize: '0.85rem', opacity: 0.75, margin: '0.25rem 0 0' }}>
              Which lists this toy shows up in. Tick at least one — a toy with none is invisible on
              the site (Franchise Firsts is computed, not ticked).
            </p>
            {ALL_CATEGORIES.map((category) => (
              <label key={category} style={{ display: 'block', marginTop: '0.4rem' }}>
                <input
                  type="checkbox"
                  checked={editingToy.categories.includes(category)}
                  onChange={(e) =>
                    updateEditingToy({
                      categories: e.target.checked
                        ? [...editingToy.categories, category]
                        : editingToy.categories.filter((c) => c !== category),
                    })
                  }
                  style={{ marginRight: '0.5rem' }}
                />
                {CATEGORY_LABELS[category]}
              </label>
            ))}
            {editingToy.categories.length === 0 && (
              <p style={{ fontSize: '0.85rem', color: '#c0392b', margin: '0.5rem 0 0' }}>
                This toy will not appear anywhere on the site.
              </p>
            )}
          </div>

          <div style={{ marginTop: '1rem' }}>
            <strong>Sources</strong>
            <p style={{ fontSize: '0.85rem', opacity: 0.75, margin: '0.25rem 0 0' }}>
              References backing up this entry. These appear at the bottom of the toy's page.
            </p>
            {editingToy.sources.map((source, index) => (
              <div key={index} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="Name, e.g. TFWiki"
                  value={source.label}
                  onChange={(e) => updateSource(index, { label: e.target.value })}
                  style={{ ...fieldStyle, marginTop: 0, flex: 1 }}
                />
                <input
                  type="url"
                  placeholder="https://..."
                  value={source.url}
                  onChange={(e) => updateSource(index, { url: e.target.value })}
                  style={{ ...fieldStyle, marginTop: 0, flex: 2 }}
                />
                <button onClick={() => removeSource(index)} aria-label="Remove source">
                  Remove
                </button>
              </div>
            ))}
            <button onClick={addSource} style={{ marginTop: '0.75rem' }}>
              + Add source
            </button>
          </div>

          <label style={{ display: 'block', marginTop: '1rem' }}>
            Toy Image
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} style={{ marginTop: '0.25rem' }} />
          </label>
          {editingToy.imagePreview && (
            <img
              src={editingToy.imagePreview}
              alt="Preview"
              style={{ marginTop: '0.75rem', maxWidth: 180, borderRadius: 8 }}
            />
          )}
          {!editingToy.imagePreview && editingToy.image && (
            <p style={{ fontSize: '0.85rem', opacity: 0.75, marginTop: '0.5rem' }}>
              Current image file: {editingToy.image} (choose a new file above to replace it)
            </p>
          )}

          <button onClick={() => setEditingIndex(null)} style={{ marginTop: '1rem' }}>
            Done editing this toy
          </button>
        </div>
      )}

      <button onClick={handleSaveAll} disabled={saveState === 'saving'} style={{ marginTop: '1.5rem', padding: '0.5rem 1.5rem' }}>
        {saveState === 'saving' ? 'Saving...' : 'Save All Changes'}
      </button>

      {saveState === 'saved' && <p style={{ color: 'green' }}>Saved! Refresh the web app to see the change.</p>}
      {saveState === 'error' && <p style={{ color: 'red' }}>Something went wrong saving. Try again.</p>}
    </main>
  )
}
