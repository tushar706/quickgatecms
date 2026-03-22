import { useState } from 'react'
import { T } from '../theme'
import { BLOCK_TYPES } from '../data'
import ImageBlock from './ImageBlock'

export default function BlockEditor({ blocks, onChange, uploadFolder }) {
  const [adding, setAdding]           = useState(false)
  const [mediaTarget, setMediaTarget] = useState(null)
  const [showLibrary, setShowLibrary] = useState(false)

  const add = (type) => {
    const nb = { id: `b${Date.now()}`, type, content: '', lang: 'java', level: 'h2', variant: 'info' }
    onChange([...blocks, nb])
    setAdding(false)
  }

  const update = (id, patch) => onChange(blocks.map(b => b.id === id ? { ...b, ...patch } : b))
  const remove = (id)        => onChange(blocks.filter(b => b.id !== id))
  const move   = (id, dir)   => {
    const arr = [...blocks]
    const i = arr.findIndex(b => b.id === id)
    const j = i + dir
    if (j < 0 || j >= arr.length) return
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
    onChange(arr)
  }

  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 700, color: T.muted, textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 12 }}>
        Content Blocks ({blocks.length})
      </div>

      {blocks.map((block) => (
        <BlockWrap key={block.id} block={block} onMove={move} onRemove={remove}>
          <BlockContent
            block={block}
            onUpdate={(patch) => update(block.id, patch)}
            uploadFolder={uploadFolder}
            onOpenLibrary={() => { setMediaTarget(block.id); setShowLibrary(true) }}
          />
        </BlockWrap>
      ))}

      {/* Add block */}
      {adding ? (
        <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, padding: 14, marginTop: 8 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: T.muted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 10 }}>Choose Block Type</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 7 }}>
            {BLOCK_TYPES.map(bt => (
              <div key={bt.id} onClick={() => add(bt.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '9px 12px', borderRadius: 6, cursor: 'pointer', border: `1px solid ${T.border}`, transition: 'all .12s' }}
                onMouseEnter={e => { e.currentTarget.style.background = T.surface2; e.currentTarget.style.borderColor = T.accent }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = T.border }}>
                <span style={{ width: 28, height: 28, background: T.surface2, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: T.accent, fontWeight: 700, flexShrink: 0 }}>{bt.icon}</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: T.text }}>{bt.label}</div>
                  <div style={{ fontSize: 10, color: T.muted }}>{bt.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => setAdding(false)} style={{ marginTop: 10, padding: '6px 14px', background: 'none', border: `1px solid ${T.border}`, borderRadius: 6, color: T.muted, cursor: 'pointer', fontSize: 12, fontFamily: 'inherit' }}>Cancel</button>
        </div>
      ) : (
        <button onClick={() => setAdding(true)}
          style={{ marginTop: 10, width: '100%', padding: '10px', background: 'none', border: `1.5px dashed ${T.border}`, borderRadius: 8, color: T.muted, cursor: 'pointer', fontSize: 13, fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          + Add Block
        </button>
      )}
    </div>
  )
}

function BlockWrap({ block, onMove, onRemove, children }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div style={{ position: 'relative', marginBottom: 10 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}>
      {hovered && (
        <div style={{ position: 'absolute', right: -92, top: 4, display: 'flex', flexDirection: 'column', gap: 4, zIndex: 10 }}>
          <ActionBtn onClick={() => onMove(block.id, -1)}>↑</ActionBtn>
          <ActionBtn onClick={() => onMove(block.id, 1)}>↓</ActionBtn>
          <ActionBtn onClick={() => onRemove(block.id)} danger>×</ActionBtn>
        </div>
      )}
      {children}
    </div>
  )
}

function BlockContent({ block, onUpdate, uploadFolder, onOpenLibrary }) {
  switch (block.type) {
    case 'paragraph':
      return <textarea style={ta(4)} placeholder="Write paragraph..." value={block.content} onChange={e => onUpdate({ content: e.target.value })} />

    case 'heading':
      return (
        <div style={{ display: 'flex', gap: 8 }}>
          <select style={{ ...input, width: 80, flexShrink: 0 }} value={block.level || 'h2'} onChange={e => onUpdate({ level: e.target.value })}>
            <option value='h2'>H2</option>
            <option value='h3'>H3</option>
          </select>
          <input style={{ ...input, flex: 1, fontWeight: 700, fontSize: block.level === 'h2' ? 17 : 14 }} placeholder="Section heading..." value={block.content} onChange={e => onUpdate({ content: e.target.value })} />
        </div>
      )

    case 'formula':
      return (
        <div style={{ border: `1px solid ${T.border}`, borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ padding: '7px 12px', background: T.surface2, borderBottom: `1px solid ${T.border}`, display: 'flex', justifyContent: 'space-between', fontSize: 11, color: T.muted }}>
            <span>∑ LaTeX Formula</span>
            <span style={{ color: T.yellow }}>Use: \int, \frac, \sum ...</span>
          </div>
          <textarea style={{ ...ta(3), fontFamily: "'JetBrains Mono',monospace", fontSize: 13, background: T.surface3, color: '#f97316', border: 'none', borderRadius: 0 }}
            placeholder="e.g. F(\omega) = \int_{-\infty}^{\infty} f(t) e^{-j\omega t} dt"
            value={block.content} onChange={e => onUpdate({ content: e.target.value })} />
          {block.content && (
            <div style={{ padding: '8px 12px', background: T.surface, borderTop: `1px solid ${T.border}`, fontSize: 11, color: T.muted }}>
              Preview: <span style={{ fontFamily: "'JetBrains Mono',monospace", color: T.text }}>{block.content}</span>
            </div>
          )}
        </div>
      )

    case 'code':
      return (
        <div style={{ border: `1px solid ${T.border}`, borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ padding: '6px 10px', background: T.surface3, borderBottom: `1px solid ${T.border}`, display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: T.muted }}>Language:</span>
            <select style={{ ...input, width: 110, padding: '3px 8px', fontSize: 12 }} value={block.lang || 'java'} onChange={e => onUpdate({ lang: e.target.value })}>
              {['java', 'python', 'c', 'cpp', 'javascript', 'sql', 'bash'].map(l => <option key={l}>{l}</option>)}
            </select>
          </div>
          <textarea style={{ ...ta(8), fontFamily: "'JetBrains Mono',monospace", fontSize: 13, background: '#0d1117', color: '#c9d1d9', border: 'none', borderRadius: 0, lineHeight: 1.7 }}
            placeholder="// Write code here..."
            value={block.content} onChange={e => onUpdate({ content: e.target.value })} />
        </div>
      )

    case 'image':
      return <ImageBlock block={block} onUpdate={onUpdate} uploadFolder={uploadFolder} onOpenLibrary={onOpenLibrary} />

    case 'callout':
      return (
        <div style={{ border: `1px solid ${T.border}`, borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ padding: '6px 10px', background: T.surface3, borderBottom: `1px solid ${T.border}`, display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: T.muted }}>Type:</span>
            <select style={{ ...input, width: 140, padding: '3px 8px', fontSize: 12 }} value={block.variant || 'info'} onChange={e => onUpdate({ variant: e.target.value })}>
              <option value='info'>💡 Info</option>
              <option value='warning'>⚠️ Warning</option>
              <option value='tip'>🎯 GATE Tip</option>
              <option value='important'>❗ Important</option>
            </select>
          </div>
          <textarea style={ta(3)} placeholder="Write callout text..." value={block.content} onChange={e => onUpdate({ content: e.target.value })} />
        </div>
      )

    case 'table':
      return (
        <div style={{ border: `1px solid ${T.border}`, borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ padding: '7px 10px', background: T.surface3, borderBottom: `1px solid ${T.border}`, fontSize: 11, color: T.muted }}>⊞ Table — use | col1 | col2 | format</div>
          <textarea style={{ ...ta(5), fontFamily: "'JetBrains Mono',monospace", fontSize: 12, background: T.surface3, lineHeight: 1.8 }}
            placeholder={'| Property | Formula | Notes |\n| Linearity | aF + bG | Sum of transforms |'}
            value={block.content} onChange={e => onUpdate({ content: e.target.value })} />
        </div>
      )

    case 'divider':
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0' }}>
          <div style={{ flex: 1, height: 1, background: T.border }} />
          <span style={{ fontSize: 11, color: T.muted }}>Section Break</span>
          <div style={{ flex: 1, height: 1, background: T.border }} />
        </div>
      )

    default: return null
  }
}

function ActionBtn({ onClick, danger, children }) {
  return (
    <button onClick={onClick} style={{ width: 26, height: 26, border: `1px solid ${danger ? 'rgba(248,81,73,.3)' : T.border}`, borderRadius: 4, background: danger ? T.redBg : T.surface2, color: danger ? T.red : T.muted, cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'inherit' }}>
      {children}
    </button>
  )
}

const input = { background: T.surface2, border: `1px solid ${T.border}`, color: T.text, padding: '7px 10px', borderRadius: 6, fontSize: 13, outline: 'none', fontFamily: 'inherit' }
const ta = (rows) => ({ ...input, width: '100%', resize: 'none', rows, display: 'block', lineHeight: 1.75, minHeight: rows * 28 + 16 })
