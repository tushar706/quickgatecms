import { useState } from 'react'
import { T } from '../theme'
import { uploadToCloudinary } from '../utils/cloudinary'

const DEMO_MEDIA = [
  { id:1, name:'fourier-diagram.webp', url:'https://res.cloudinary.com/demo/image/upload/w_400/sample.jpg',     folder:'ece/signals',    size:'145 KB', date:'20 Mar' },
  { id:2, name:'sorting-viz.png',      url:'https://res.cloudinary.com/demo/image/upload/w_400/cld-sample.jpg', folder:'cs/algorithms',  size:'210 KB', date:'19 Mar' },
  { id:3, name:'stress-strain.png',    url:'https://res.cloudinary.com/demo/image/upload/w_400/cld-sample-2.jpg',folder:'me/som',        size:'188 KB', date:'18 Mar' },
  { id:4, name:'bode-plot.webp',       url:'https://res.cloudinary.com/demo/image/upload/w_400/cld-sample-3.jpg',folder:'ece/control',   size:'220 KB', date:'17 Mar' },
  { id:5, name:'transformer.png',      url:'https://res.cloudinary.com/demo/image/upload/w_400/cld-sample-4.jpg',folder:'ee/machines',   size:'165 KB', date:'16 Mar' },
  { id:6, name:'beam-diagram.png',     url:'https://res.cloudinary.com/demo/image/upload/w_400/cld-sample-5.jpg',folder:'ce/structural', size:'198 KB', date:'15 Mar' },
]

export default function MediaLibrary({ onInsert, onClose, uploadFolder }) {
  const [media,    setMedia]    = useState(DEMO_MEDIA)
  const [filter,   setFilter]   = useState('')
  const [selected, setSelected] = useState(null)
  const [uploading,setUploading]= useState(false)

  const filtered = media.filter(m =>
    m.name.toLowerCase().includes(filter.toLowerCase()) ||
    m.folder.toLowerCase().includes(filter.toLowerCase())
  )

  const handleUpload = async (file) => {
    if (!file) return
    setUploading(true)
    try {
      const res = await uploadToCloudinary(file, uploadFolder, () => {})
      const newItem = { id: Date.now(), name: file.name, url: res.secure_url, folder: uploadFolder, size: `${Math.round(res.bytes / 1024)} KB`, date: 'Today' }
      setMedia(prev => [newItem, ...prev])
    } catch (err) {
      alert('Upload failed: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 500, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 14, width: '100%', maxWidth: 740, maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Header */}
        <div style={{ padding: '14px 18px', borderBottom: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: T.heading, flex: 1 }}>📂 Media Library</div>
          <input style={{ background: T.surface2, border: `1px solid ${T.border}`, color: T.text, padding: '6px 10px', borderRadius: 6, fontSize: 12, outline: 'none', width: 180 }}
            placeholder="Search..." value={filter} onChange={e => setFilter(e.target.value)} />
          <label style={{ padding: '6px 12px', background: T.accent, color: '#fff', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: uploading ? 'wait' : 'pointer', whiteSpace: 'nowrap' }}>
            {uploading ? '⏳ Uploading...' : '⬆ Upload New'}
            <input type="file" accept="image/*" style={{ display: 'none' }} disabled={uploading} onChange={e => e.target.files[0] && handleUpload(e.target.files[0])} />
          </label>
          <button onClick={onClose} style={{ background: 'none', border: `1px solid ${T.border}`, borderRadius: 6, color: T.muted, padding: '6px 12px', cursor: 'pointer', fontSize: 12, fontFamily: 'inherit' }}>✕</button>
        </div>

        {/* Grid */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
          {filtered.map(m => (
            <div key={m.id}
              onClick={() => setSelected(m.id === selected ? null : m.id)}
              style={{ border: `2px solid ${m.id === selected ? T.accent : T.border}`, borderRadius: 8, overflow: 'hidden', cursor: 'pointer', background: m.id === selected ? T.accentBg : T.surface2, transition: 'all .15s' }}>
              <div style={{ height: 100, overflow: 'hidden', background: T.surface3 }}>
                <img src={m.url} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none' }} />
              </div>
              <div style={{ padding: '7px 9px' }}>
                <div style={{ fontSize: 11, color: T.text, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</div>
                <div style={{ fontSize: 10, color: T.muted, marginTop: 2 }}>{m.folder} · {m.size}</div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ gridColumn: '1/-1', padding: 32, textAlign: 'center', color: T.muted, fontSize: 13 }}>No media found.</div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 18px', borderTop: `1px solid ${T.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: T.muted }}>{filtered.length} files · Click to select</span>
          <button
            disabled={!selected}
            onClick={() => { const m = media.find(x => x.id === selected); if (m) onInsert(m.url); }}
            style={{ padding: '7px 16px', background: selected ? T.accent : T.surface3, color: selected ? '#fff' : T.muted, border: 'none', borderRadius: 6, cursor: selected ? 'pointer' : 'default', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', transition: 'all .15s' }}>
            Insert Selected →
          </button>
        </div>
      </div>
    </div>
  )
}
