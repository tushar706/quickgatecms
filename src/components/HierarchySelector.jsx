import { T } from '../theme'
import { BRANCHES, SUBJECTS, CHAPTERS } from '../data'

const TOPIC_SUGGESTIONS = ['Introduction', 'Key Concepts', 'Formulas', 'Properties', 'Applications', 'GATE Tips', 'Solved Examples', 'PYQ Analysis']

export default function HierarchySelector({ form, onChange }) {
  const branchId      = BRANCHES.find(b => b.name === form.branch)?.id || ''
  const availSubjects = SUBJECTS[branchId] || []
  const availChapters = CHAPTERS[form.subject] || []
  const chapterNum    = availChapters.indexOf(form.chapter) + 1

  const set = (patch) => onChange({ ...form, ...patch })

  const slugify = (s) => s?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || ''

  return (
    <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, padding: 18, marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <span style={{ color: T.accent, fontSize: 15 }}>⊕</span>
        <span style={{ fontSize: 13, fontWeight: 700, color: T.heading }}>Content Hierarchy</span>
        <span style={{ fontSize: 11, color: T.muted }}>Branch → Subject → Chapter → Topic</span>
      </div>

      {/* Row 1: Branch + Subject */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <Field label="Branch *">
          <select style={selectStyle} value={form.branch}
            onChange={e => set({ branch: e.target.value, subject: '', chapter: '', topic: '' })}>
            <option value=''>Select branch...</option>
            {BRANCHES.map(b => <option key={b.id} value={b.name}>{b.icon} {b.name} ({b.short})</option>)}
          </select>
        </Field>

        <Field label="Subject *">
          <select style={selectStyle} value={form.subject}
            onChange={e => set({ subject: e.target.value, chapter: '', topic: '' })}
            disabled={!form.branch}>
            <option value=''>Select subject...</option>
            {availSubjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
      </div>

      {/* Chapter dropdown */}
      <Field label="Chapter *" style={{ marginBottom: 12 }}>
        <select style={selectStyle} value={form.chapter}
          onChange={e => set({ chapter: e.target.value, topic: '' })}
          disabled={!form.subject}>
          <option value=''>Select chapter...</option>
          {availChapters.map((c, i) => <option key={c} value={c}>Chapter {i + 1} — {c}</option>)}
        </select>
        {form.chapter && (
          <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ background: T.accentBg, color: T.accent, padding: '2px 9px', borderRadius: 5, fontSize: 11, fontWeight: 700 }}>
              Chapter {chapterNum}
            </span>
            <span style={{ fontSize: 11, color: T.muted }}>{form.chapter}</span>
          </div>
        )}
      </Field>

      {/* Topic */}
      <Field label="Topic *">
        <input style={inputStyle} placeholder="e.g. Definition & Properties, ROC, Transform Pairs..."
          value={form.topic}
          onChange={e => set({ topic: e.target.value })}
          disabled={!form.chapter}
        />
        {form.chapter && (
          <div style={{ marginTop: 6, display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 10, color: T.muted }}>Quick:</span>
            {TOPIC_SUGGESTIONS.map(t => (
              <span key={t} onClick={() => set({ topic: t })}
                style={{ fontSize: 11, color: T.accent, background: T.accentBg, padding: '2px 7px', borderRadius: 4, cursor: 'pointer', border: `1px solid ${T.accent}30` }}
              >{t}</span>
            ))}
          </div>
        )}
      </Field>

      {/* URL Preview */}
      {form.branch && (
        <div style={{ marginTop: 14, padding: '10px 14px', background: T.surface2, borderRadius: 6, border: `1px solid ${T.border}` }}>
          <div style={{ fontSize: 10, color: T.muted, marginBottom: 5, textTransform: 'uppercase', letterSpacing: '.06em' }}>URL Preview</div>
          <div style={{ fontSize: 11, color: T.accent, fontFamily: "'JetBrains Mono',monospace", wordBreak: 'break-all' }}>
            quickrevise.in
            <span style={{ color: T.text }}>
              {form.branch && ` / ${BRANCHES.find(b => b.name === form.branch)?.id}`}
              {form.subject && ` / ${slugify(form.subject)}`}
              {form.chapter && ` / chapter-${chapterNum}`}
              {form.topic && ` / ${slugify(form.topic)}`}
            </span>
          </div>
          {/* Breadcrumb */}
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
            {[
              form.branch,
              form.subject,
              form.chapter && `Chapter ${chapterNum}: ${form.chapter}`,
              form.topic
            ].filter(Boolean).map((v, i, arr) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ fontSize: 11, color: i === 2 ? T.green : T.accent, fontWeight: 500 }}>{v}</span>
                {i < arr.length - 1 && <span style={{ color: T.muted, fontSize: 10 }}>›</span>}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Field({ label, children, style }) {
  return (
    <div style={style}>
      <label style={{ display: 'block', fontSize: 10, fontWeight: 700, color: '#7d8590', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 5 }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle  = { background: '#1c2128', border: `1px solid #30363d`, color: '#e6edf3', padding: '7px 11px', borderRadius: 6, fontSize: 13, outline: 'none', width: '100%' }
const selectStyle = { ...inputStyle, cursor: 'pointer' }
