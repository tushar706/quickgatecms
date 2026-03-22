import { useState } from 'react'
import { T } from '../theme'
import { uploadToCloudinary } from '../utils/cloudinary'

export default function ImageBlock({ block, onUpdate, onOpenLibrary, uploadFolder }) {
  const [uploading, setUploading] = useState(false)
  const [progress,  setProgress]  = useState(0)
  const [error,     setError]     = useState(null)

  const handleUpload = async (file) => {
    if (!file) return
    setUploading(true)
    setProgress(0)
    setError(null)
    try {
      const res = await uploadToCloudinary(file, uploadFolder, setProgress)
      onUpdate({ content: res.secure_url, publicId: res.public_id, width: res.width, height: res.height })
    } catch (err) {
      setError(err.message || 'Upload failed. Check Cloudinary credentials in .env')
    } finally {
      setUploading(false)
      setProgress(0)
    }
  }

  return (
    <div style={{ border: `1px solid ${T.border}`, borderRadius: 10, overflow: 'hidden' }}>
      {/* Toolbar */}
      <div style={{ padding: '8px 12px', background: T.surface2, borderBottom: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 13 }}>🖼</span>
          <span style={{ fontSize: 11, color: T.muted }}>Image Block</span>
          {block.content && <span style={{ fontSize: 10, color: T.green, background: T.greenBg, padding: '1px 6px', borderRadius: 10 }}>✓ Uploaded</span>}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <label style={{ padding: '5px 11px', background: T.accent, color: '#fff', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            ⬆ Upload
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => e.target.files[0] && handleUpload(e.target.files[0])} />
          </label>
          <button onClick={onOpenLibrary} style={{ padding: '5px 11px', background: T.surface3, color: T.muted, border: `1px solid ${T.border}`, borderRadius: 6, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
            📂 Library
          </button>
        </div>
      </div>

      {/* Progress */}
      {uploading && (
        <div style={{ padding: '12px 14px', background: T.surface3 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 5 }}>
            <span style={{ color: T.muted }}>Uploading to Cloudinary...</span>
            <span style={{ color: T.accent, fontWeight: 700 }}>{progress}%</span>
          </div>
          <div style={{ height: 4, background: T.border, borderRadius: 2 }}>
            <div style={{ height: '100%', width: `${progress}%`, background: T.accent, borderRadius: 2, transition: 'width .15s' }} />
          </div>
        </div>
      )}

      {/* Preview */}
      {block.content && !uploading && (
        <div style={{ padding: 12 }}>
          <img src={block.content} alt={block.alt || 'preview'} style={{ width: '100%', maxHeight: 200, objectFit: 'contain', borderRadius: 6, background: T.surface3 }} onError={e => e.target.style.display = 'none'} />
          <div style={{ marginTop: 8, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ fontSize: 11, color: T.muted, background: T.surface3, padding: '3px 8px', borderRadius: 4, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: "'JetBrains Mono',monospace" }}>
              {block.content}
            </div>
            <button onClick={() => navigator.clipboard.writeText(block.content)} style={iconBtn}>⧉ Copy</button>
            <button onClick={() => onUpdate({ content: '', publicId: '' })} style={{ ...iconBtn, color: T.red, border: `1px solid rgba(248,81,73,.3)` }}>× Remove</button>
          </div>
          <input style={{ ...fieldInput, marginTop: 7 }} placeholder="Alt text (SEO)..." value={block.alt || ''} onChange={e => onUpdate({ alt: e.target.value })} />
          <input style={{ ...fieldInput, marginTop: 5 }} placeholder="Caption (optional)..." value={block.caption || ''} onChange={e => onUpdate({ caption: e.target.value })} />
        </div>
      )}

      {/* Empty */}
      {!block.content && !uploading && (
        <div style={{ padding: 24, textAlign: 'center' }}>
          <div style={{ fontSize: 28, marginBottom: 6 }}>☁</div>
          <div style={{ fontSize: 13, color: T.muted }}>Upload image to Cloudinary</div>
          <div style={{ fontSize: 11, color: T.border, marginTop: 3 }}>PNG, JPG, SVG, WebP · auto-optimized</div>
          {error && <div style={{ marginTop: 8, fontSize: 11, color: T.red }}>{error}</div>}
        </div>
      )}
    </div>
  )
}

const iconBtn   = { padding: '3px 9px', background: T.surface3, border: `1px solid ${T.border}`, borderRadius: 4, color: T.muted, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 }
const fieldInput = { background: T.surface2, border: `1px solid ${T.border}`, color: T.text, padding: '6px 10px', borderRadius: 6, fontSize: 12, outline: 'none', width: '100%' }
