import { useState } from 'react'
import { T, statusStyle } from '../theme'
import { BRANCHES, CHAPTERS } from '../data'
import HierarchySelector from './HierarchySelector'
import BlockEditor from './BlockEditor'
import MediaLibrary from './MediaLibrary'
import { uploadToCloudinary } from '../utils/cloudinary'
import { saveArticle } from '../utils/supabase'

const INIT_BLOCKS = [{ id: 'b1', type: 'paragraph', content: 'Start writing your article here.' }]

export default function ArticleEditor({ article, onSave, onBack, isMobile }) {
  const [form, setForm] = useState(article ? {
    title: article.title, branch: article.branch, subject: article.subject,
    chapter: article.chapter, topic: article.topic, status: article.status,
    metaTitle: '', metaDesc: '', metaKeywords: '', coverImage: '', coverPublicId: '',
  } : {
    title: '', branch: '', subject: '', chapter: '', topic: '', status: 'Draft',
    metaTitle: '', metaDesc: '', metaKeywords: '', coverImage: '', coverPublicId: '',
  })

  const [blocks,       setBlocks]       = useState(INIT_BLOCKS)
  const [view,         setView]         = useState('editor')
  const [mediaOpen,    setMediaOpen]    = useState(false)
  const [mediaTarget,  setMediaTarget]  = useState(null)
  const [coverLoading, setCoverLoading] = useState(false)
  const [coverPct,     setCoverPct]     = useState(0)
  const [metaOpen,     setMetaOpen]     = useState(false)
  const [saving,       setSaving]       = useState(false)
  const [saveMsg,      setSaveMsg]      = useState(null)

  const branchId     = BRANCHES.find(b => b.name === form.branch)?.id || ''
  const availChapters = CHAPTERS[form.subject] || []
  const chapterNum   = availChapters.indexOf(form.chapter) + 1

  const uploadFolder = `${branchId}/${form.subject?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'general'}`

  const handleCoverUpload = async (file) => {
    if (!file) return
    setCoverLoading(true); setCoverPct(0)
    try {
      const res = await uploadToCloudinary(file, 'covers', setCoverPct)
      setForm(p => ({ ...p, coverImage: res.secure_url, coverPublicId: res.public_id }))
    } catch (err) { alert('Cover upload failed: ' + err.message) }
    finally { setCoverLoading(false) }
  }

  const handleMediaInsert = (url) => {
    if (mediaTarget === 'cover') {
      setForm(p => ({ ...p, coverImage: url }))
    } else if (mediaTarget) {
      setBlocks(prev => prev.map(b => b.id === mediaTarget ? { ...b, content: url } : b))
    }
    setMediaOpen(false); setMediaTarget(null)
  }

  const handleSave = async (status) => {
    if (!form.title)   { alert('Title daalo!');        return }
    if (!form.branch)  { alert('Branch select karo!'); return }
    if (!form.subject) { alert('Subject select karo!');return }
    if (!form.chapter) { alert('Chapter select karo!'); return }

    setSaving(true)
    try {
      const chNum     = availChapters.indexOf(form.chapter) + 1
      const finalForm = {
        ...form,
        status:        status || form.status,
        chapterNumber: chNum,
        blocks:        JSON.stringify(blocks),
      }

      await saveArticle(finalForm, article?.id || null)

      const msg = status === 'PUBLISHED' ? '✅ Published! Live ho gaya!' : '✅ Saved!'
      alert(msg)
      onSave()
    } catch (err) {
      alert('Save failed: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Topbar */}
      <div style={{ background: T.surface, borderBottom: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', padding: '8px 12px', gap: 8, flexShrink: 0, flexWrap: 'wrap', minHeight: 52 }}>
        <button onClick={onBack} style={ghostBtn}>← Back</button>
        <div style={{ display: 'flex', background: T.surface2, border: `1px solid ${T.border}`, borderRadius: 6, padding: 3, gap: 2 }}>
          {['editor', 'preview'].map(t => (
            <button key={t} onClick={() => setView(t)} style={{ ...tabBtn, background: view === t ? T.surface3 : 'transparent', color: view === t ? T.text : T.muted }}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ flex: 1, minWidth: isMobile ? '100%' : 'auto', display: 'flex', gap: 6, justifyContent: isMobile ? 'stretch' : 'flex-end', flexWrap: 'wrap' }}>
          <button onClick={() => handleSave('DRAFT')} disabled={saving} style={{ ...ghostBtn, flex: isMobile ? 1 : 'none', fontSize: 12, opacity: saving ? .6 : 1 }}>
            {isMobile ? 'Draft' : 'Save Draft'}
          </button>
          <button onClick={() => handleSave('REVIEW')} disabled={saving} style={{ ...ghostBtn, color: T.yellow, borderColor: T.yellow + '50', flex: isMobile ? 1 : 'none', fontSize: 12, opacity: saving ? .6 : 1 }}>
            Review
          </button>
          <button onClick={() => handleSave('PUBLISHED')} disabled={saving} style={{ ...primaryBtn, flex: isMobile ? 1 : 'none', fontSize: 12, opacity: saving ? .6 : 1 }}>
            {saving ? 'Saving...' : 'Publish →'}
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Main editor area */}
        <div style={{ flex: 1, overflow: 'auto', padding: isMobile ? '16px 12px' : '24px 20px' }}>
          {view === 'editor' && (
            <>
              {/* Title */}
              <input
                style={{ width: '100%', fontSize: 22, fontWeight: 800, padding: '10px 0', background: 'transparent', border: 'none', borderBottom: `2px solid ${T.border}`, borderRadius: 0, color: T.heading, outline: 'none', marginBottom: 22 }}
                placeholder="Article title..."
                value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              />

              <HierarchySelector form={form} onChange={setForm} />

              <BlockEditor
                blocks={blocks}
                onChange={setBlocks}
                uploadFolder={uploadFolder}
              />
            </>
          )}

          {view === 'preview' && (
            <Preview form={form} blocks={blocks} chapterNum={chapterNum} />
          )}

          {/* Mobile — Settings button at bottom */}
          {isMobile && (
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: `1px solid ${T.border}` }}>
              <button onClick={() => setMetaOpen(true)}
                style={{ width: '100%', padding: '12px', background: T.surface2, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                ⚙️ Article Settings (Status, SEO, Cover)
              </button>
            </div>
          )}
        </div>

        {/* Right meta sidebar — desktop only */}
        {!isMobile && (
          <MetaSidebarContent
            form={form}
            onChange={setForm}
            availChapters={availChapters}
            coverLoading={coverLoading}
            coverPct={coverPct}
            onCoverUpload={handleCoverUpload}
            onOpenLibrary={(target) => { setMediaTarget(target); setMediaOpen(true) }}
            blocks={blocks}
            chapterNum={chapterNum}
          />
        )}

        {/* Mobile meta bottom sheet */}
        {isMobile && metaOpen && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 500, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
            <div style={{ background: 'rgba(0,0,0,0.6)' }} onClick={() => setMetaOpen(false)} style={{ flex: 1 }} />
            <div style={{ background: T.surface, borderRadius: '16px 16px 0 0', maxHeight: '80vh', overflow: 'auto', padding: '0 0 20px' }}>
              <div style={{ padding: '12px 16px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${T.border}`, position: 'sticky', top: 0, background: T.surface }}>
                <span style={{ fontWeight: 700, color: T.heading, fontSize: 14 }}>Article Settings</span>
                <button onClick={() => setMetaOpen(false)} style={{ background: 'none', border: 'none', color: T.muted, fontSize: 20, cursor: 'pointer' }}>✕</button>
              </div>
              <div style={{ padding: '0 16px' }}>
                <MetaSidebarContent
                  form={form}
                  onChange={setForm}
                  availChapters={availChapters}
                  coverLoading={coverLoading}
                  coverPct={coverPct}
                  onCoverUpload={handleCoverUpload}
                  onOpenLibrary={(target) => { setMediaTarget(target); setMediaOpen(true) }}
                  blocks={blocks}
                  chapterNum={chapterNum}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {mediaOpen && (
        <MediaLibrary
          onInsert={handleMediaInsert}
          onClose={() => setMediaOpen(false)}
          uploadFolder={uploadFolder}
        />
      )}
    </div>
  )
}

// ── Preview ───────────────────────────────────────────────────────────────────
function Preview({ form, blocks, chapterNum }) {
  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <div style={{ fontSize: 11, color: T.muted, marginBottom: 16 }}>
        {[form.branch, form.subject, form.chapter && `Chapter ${chapterNum}: ${form.chapter}`, form.topic].filter(Boolean).join(' › ')}
      </div>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: T.heading, marginBottom: 12 }}>{form.title || 'Untitled'}</h1>
      <hr style={{ border: 'none', borderTop: `1px solid ${T.border}`, margin: '20px 0' }} />
      {blocks.map((b, i) => <PreviewBlock key={i} block={b} />)}
    </div>
  )
}

function PreviewBlock({ block }) {
  switch (block.type) {
    case 'paragraph': return <p style={{ fontSize: 15, lineHeight: 1.85, color: '#cdd9e5', marginBottom: 16 }}>{block.content}</p>
    case 'heading':   return block.level === 'h2'
      ? <h2 style={{ fontSize: 20, fontWeight: 700, color: T.heading, margin: '32px 0 12px', paddingBottom: 10, borderBottom: `1px solid ${T.border}` }}>{block.content}</h2>
      : <h3 style={{ fontSize: 16, fontWeight: 600, color: T.heading, margin: '22px 0 8px' }}>{block.content}</h3>
    case 'formula':   return <div style={{ background: '#1c2d42', border: `1.5px solid #2f81f7`, borderLeft: `4px solid #2f81f7`, borderRadius: '0 8px 8px 0', padding: '14px 18px', fontFamily: "'JetBrains Mono',monospace", fontSize: 14, color: T.heading, margin: '16px 0' }}>{block.content}</div>
    case 'code':      return <pre style={{ background: '#0d1117', border: `1px solid ${T.border}`, borderRadius: 8, padding: '16px', fontFamily: "'JetBrains Mono',monospace", fontSize: 13, color: '#c9d1d9', overflow: 'auto', lineHeight: 1.7, margin: '16px 0' }}>{block.content}</pre>
    case 'image':     return block.content ? <img src={block.content} alt={block.alt || ''} style={{ width: '100%', borderRadius: 8, margin: '16px 0' }} /> : null
    case 'divider':   return <hr style={{ border: 'none', borderTop: `1px solid ${T.border}`, margin: '24px 0' }} />
    default:          return null
  }
}

// ── Meta Sidebar ──────────────────────────────────────────────────────────────
function MetaSidebar({ form, onChange, availChapters, coverLoading, coverPct, onCoverUpload, onOpenLibrary, blocks, chapterNum }) {
  const ss = statusStyle(form.status)
  return (
    <div style={{ width: 260, background: T.surface, borderLeft: `1px solid ${T.border}`, overflow: 'auto', padding: 16, flexShrink: 0, display: 'none' }}
      className="meta-sidebar">
      {/* Use inline display for desktop — handled via CSS */}
      <MetaSidebarContent {...{ form, onChange, availChapters, coverLoading, coverPct, onCoverUpload, onOpenLibrary, blocks, chapterNum, ss }} />
    </div>
  )
}

function MetaSidebarContent({ form, onChange, availChapters, coverLoading, coverPct, onCoverUpload, onOpenLibrary, blocks, chapterNum, ss }) {
  return (
    <aside style={{ width: 260, background: T.surface, borderLeft: `1px solid ${T.border}`, overflow: 'auto', padding: 16, flexShrink: 0 }}>
      {/* Status */}
      <SectionTitle>Publish Status</SectionTitle>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 16 }}>
        {['Draft', 'Review', 'Published'].map(s => {
          const st = statusStyle(s)
          const active = form.status === s
          return (
            <div key={s} onClick={() => onChange(p => ({ ...p, status: s }))}
              style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 11px', borderRadius: 6, border: `1px solid ${active ? st.dot : T.border}`, background: active ? st.bg : T.surface2, cursor: 'pointer', transition: 'all .12s' }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: st.dot, flexShrink: 0 }} />
              <span style={{ fontSize: 12, fontWeight: 500, color: active ? st.text : T.muted }}>{s}</span>
              {active && <span style={{ marginLeft: 'auto', fontSize: 11, color: st.text }}>✓</span>}
            </div>
          )
        })}
      </div>

      <Divider />

      {/* SEO */}
      <SectionTitle>SEO Meta</SectionTitle>
      <Field label="Meta Title">
        <input style={inp} placeholder="SEO title..." value={form.metaTitle} onChange={e => onChange(p => ({ ...p, metaTitle: e.target.value }))} />
        <div style={{ fontSize: 10, color: form.metaTitle.length > 60 ? T.red : T.muted, marginTop: 3 }}>{form.metaTitle.length}/60</div>
      </Field>
      <Field label="Meta Description">
        <textarea style={{ ...inp, resize: 'none', minHeight: 68 }} placeholder="Brief description..." value={form.metaDesc} onChange={e => onChange(p => ({ ...p, metaDesc: e.target.value }))} />
        <div style={{ fontSize: 10, color: form.metaDesc.length > 160 ? T.red : T.muted, marginTop: 3 }}>{form.metaDesc.length}/160</div>
      </Field>
      <Field label="Keywords">
        <input style={inp} placeholder="gate, signals, fourier..." value={form.metaKeywords} onChange={e => onChange(p => ({ ...p, metaKeywords: e.target.value }))} />
      </Field>

      <Divider />

      {/* Cover Image */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <SectionTitle style={{ margin: 0 }}>Cover Image</SectionTitle>
        <button onClick={() => onOpenLibrary('cover')} style={{ fontSize: 10, color: T.accent, background: T.accentBg, border: 'none', borderRadius: 4, padding: '2px 7px', cursor: 'pointer', fontFamily: 'inherit' }}>📂 Library</button>
      </div>

      {coverLoading && (
        <div style={{ marginBottom: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 4 }}>
            <span style={{ color: T.muted }}>Uploading...</span>
            <span style={{ color: T.accent }}>{coverPct}%</span>
          </div>
          <div style={{ height: 3, background: T.border, borderRadius: 2 }}>
            <div style={{ height: '100%', width: `${coverPct}%`, background: T.accent, borderRadius: 2 }} />
          </div>
        </div>
      )}

      {form.coverImage ? (
        <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', border: `1px solid ${T.border}` }}>
          <img src={form.coverImage} alt="cover" style={{ width: '100%', height: 100, objectFit: 'cover' }} />
          <button onClick={() => onChange(p => ({ ...p, coverImage: '', coverPublicId: '' }))}
            style={{ position: 'absolute', top: 5, right: 5, background: 'rgba(248,81,73,.85)', border: 'none', borderRadius: 4, color: '#fff', fontSize: 12, padding: '2px 7px', cursor: 'pointer' }}>×</button>
        </div>
      ) : (
        <label style={{ display: 'block', border: `2px dashed ${T.border}`, borderRadius: 8, padding: '18px 14px', textAlign: 'center', cursor: 'pointer' }}>
          <div style={{ fontSize: 22, marginBottom: 5 }}>☁</div>
          <div style={{ fontSize: 11, color: T.muted }}>Click to upload cover</div>
          <div style={{ fontSize: 10, color: T.border, marginTop: 2 }}>PNG, JPG, WebP</div>
          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => e.target.files[0] && onCoverUpload(e.target.files[0])} />
        </label>
      )}

      <Divider />

      {/* Summary */}
      <SectionTitle>Summary</SectionTitle>
      <div style={{ background: T.surface2, borderRadius: 7, padding: 12, fontSize: 11 }}>
        {[
          { l: 'Branch',  v: form.branch  || '—' },
          { l: 'Subject', v: form.subject || '—' },
          { l: 'Chapter', v: form.chapter ? `Ch ${chapterNum}: ${form.chapter}` : '—' },
          { l: 'Topic',   v: form.topic   || '—' },
          { l: 'Blocks',  v: `${blocks.length} blocks` },
          { l: 'Status',  v: form.status },
        ].map((row, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: i < 5 ? `1px solid ${T.border}` : 'none' }}>
            <span style={{ color: T.muted }}>{row.l}</span>
            <span style={{ color: T.text, fontWeight: 500, maxWidth: 130, textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.v}</span>
          </div>
        ))}
      </div>
    </aside>
  )
}

function SectionTitle({ children, style }) {
  return <div style={{ fontSize: 11, fontWeight: 700, color: T.muted, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8, ...style }}>{children}</div>
}
function Divider() { return <div style={{ height: 1, background: T.border, margin: '14px 0' }} /> }
function Field({ label, children }) {
  return <div style={{ marginBottom: 10 }}>
    <label style={{ display: 'block', fontSize: 10, color: T.muted, marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.05em' }}>{label}</label>
    {children}
  </div>
}

const inp      = { background: T.surface2, border: `1px solid ${T.border}`, color: T.text, padding: '6px 9px', borderRadius: 5, fontSize: 12, outline: 'none', width: '100%', fontFamily: 'inherit' }
const ghostBtn  = { background: 'transparent', color: T.muted, border: `1px solid ${T.border}`, padding: '6px 12px', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontFamily: 'inherit', transition: 'all .12s' }
const primaryBtn = { background: T.accent, color: '#fff', border: 'none', padding: '7px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit' }
const tabBtn    = { padding: '5px 12px', borderRadius: 5, fontSize: 12, fontWeight: 500, cursor: 'pointer', border: 'none', fontFamily: 'inherit', transition: 'all .12s' }

export { MetaSidebarContent }
