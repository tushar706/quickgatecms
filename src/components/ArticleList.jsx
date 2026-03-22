import { useState, useEffect } from 'react'
import { T, statusStyle } from '../theme'
import { BRANCHES } from '../data'
import { fetchArticles, deleteArticle as deleteFromSupabase } from '../utils/supabase'

export default function ArticleList({ onNew, onEdit, isMobile }) {
  const [articles, setArticles] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [filterB,  setFilterB]  = useState('')
  const [filterS,  setFilterS]  = useState('')

  useEffect(() => { load() }, [filterB, filterS])

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await fetchArticles({
        branchId: filterB || undefined,
        status:   filterS || undefined,
        search:   search  || undefined,
      })
      setArticles(data || [])
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const handleSearch = (e) => {
    setSearch(e.target.value)
  }

  const handleSearchSubmit = (e) => {
    if (e.key === 'Enter') load()
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this article?')) return
    try {
      await deleteFromSupabase(id)
      setArticles(prev => prev.filter(a => a.id !== id))
    } catch (err) { alert('Delete failed: ' + err.message) }
  }

  // Normalize Supabase data
  const normalized = articles.map(a => ({
    ...a,
    branch:     a.branch_name,
    subject:    a.subject_name,
    chapter:    a.chapter_name,
    chapterNum: a.chapter_number,
    topic:      a.topic_name,
    updatedAt:  a.updated_at
      ? new Date(a.updated_at).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })
      : '—',
  }))

  const stats = [
    { label:'Total',     val: articles.length,                                      color: T.accent },
    { label:'Published', val: articles.filter(a=>a.status==='PUBLISHED').length,    color: T.green  },
    { label:'Draft',     val: articles.filter(a=>a.status==='DRAFT').length,        color: T.muted  },
    { label:'Review',    val: articles.filter(a=>a.status==='REVIEW').length,       color: T.yellow },
  ]

  return (
    <div style={{ flex:1, overflow:'auto', padding:'20px 16px' }}>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:18, fontWeight:800, color:T.heading }}>Articles</h1>
          <p style={{ fontSize:12, color:T.muted, marginTop:2 }}>{articles.length} articles</p>
        </div>
        <button onClick={onNew} style={btnPrimary}>+ New Article</button>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:20 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:8, padding:'12px 14px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span style={{ fontSize:11, color:T.muted }}>{s.label}</span>
            <span style={{ fontSize:20, fontWeight:800, color:s.color }}>{s.val}</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap' }}>
        <div style={{ position:'relative', flex:1, minWidth:200 }}>
          <span style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:T.muted, fontSize:14, pointerEvents:'none' }}>🔍</span>
          <input style={{ ...inputStyle, paddingLeft:32, width:'100%' }}
            placeholder="Search articles... (Enter press karo)"
            value={search}
            onChange={handleSearch}
            onKeyDown={handleSearchSubmit}
          />
        </div>
        <select style={{ ...inputStyle, width:120 }} value={filterB} onChange={e=>{setFilterB(e.target.value)}}>
          <option value=''>All Branches</option>
          {BRANCHES.map(b=><option key={b.id} value={b.id}>{b.short}</option>)}
        </select>
        <select style={{ ...inputStyle, width:120 }} value={filterS} onChange={e=>setFilterS(e.target.value)}>
          <option value=''>All Status</option>
          <option value='PUBLISHED'>Published</option>
          <option value='DRAFT'>Draft</option>
          <option value='REVIEW'>Review</option>
        </select>
        <button onClick={load} style={{ ...btnPrimary, padding:'8px 14px' }}>🔄 Refresh</button>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ textAlign:'center', padding:40, color:T.muted }}>
          <div style={{ fontSize:24, marginBottom:8 }}>⏳</div>
          Loading articles from Supabase...
        </div>
      )}

      {/* Articles */}
      {!loading && (
        <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:10, overflow:'hidden' }}>
          {isMobile ? (
            // Mobile cards
            <div>
              {normalized.map((a, i) => {
                const ss = statusStyle(a.status)
                return (
                  <div key={a.id} style={{ padding:'14px 16px', borderBottom: i<normalized.length-1 ? `1px solid ${T.border}` : 'none' }}>
                    <div onClick={() => onEdit(a)} style={{ cursor:'pointer' }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8, marginBottom:8 }}>
                        <div style={{ fontSize:14, fontWeight:600, color:T.heading, flex:1, lineHeight:1.4 }}>{a.title}</div>
                        <span style={{ background:ss.bg, color:ss.text, padding:'2px 8px', borderRadius:10, fontSize:11, fontWeight:600, flexShrink:0, display:'inline-flex', alignItems:'center', gap:4 }}>
                          <span style={{ width:5, height:5, borderRadius:'50%', background:ss.dot }}/>
                          {a.status}
                        </span>
                      </div>
                      <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginBottom:10 }}>
                        <span style={{ background:T.accentBg, color:T.accent, padding:'1px 7px', borderRadius:10, fontSize:11, fontWeight:600 }}>{a.branch}</span>
                        <span style={{ fontSize:10, color:T.muted, background:T.surface2, padding:'1px 6px', borderRadius:4, border:`1px solid ${T.border}` }}>{a.subject}</span>
                      </div>
                    </div>
                    <div style={{ display:'flex', gap:8 }}>
                      <button onClick={() => onEdit(a)} style={{ ...btnGhost, flex:1, justifyContent:'center' }}>✏️ Edit</button>
                      <button onClick={() => handleDelete(a.id)} style={{ ...btnDanger, flex:1, justifyContent:'center' }}>🗑 Delete</button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            // Desktop table
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', minWidth:600 }}>
                <thead>
                  <tr style={{ borderBottom:`1px solid ${T.border}` }}>
                    {['Title & Hierarchy','Branch','Status','Updated','Actions'].map(h=>(
                      <th key={h} style={{ padding:'10px 14px', textAlign:'left', fontSize:11, color:T.muted, fontWeight:600, textTransform:'uppercase', letterSpacing:'.05em', whiteSpace:'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {normalized.map((a, i) => {
                    const ss = statusStyle(a.status)
                    return (
                      <tr key={a.id}
                        style={{ borderBottom: i<normalized.length-1 ? `1px solid ${T.border}` : 'none', cursor:'pointer', transition:'background .1s' }}
                        onMouseEnter={e=>e.currentTarget.style.background=T.surface2}
                        onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                        <td style={{ padding:'12px 14px' }} onClick={()=>onEdit(a)}>
                          <div style={{ fontSize:13, fontWeight:600, color:T.heading, marginBottom:4 }}>{a.title}</div>
                          <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
                            {[a.subject, `Chapter ${a.chapterNum}: ${a.chapter}`, a.topic].filter(Boolean).map((v,j)=>(
                              <span key={j} style={{ fontSize:10, color:T.muted, background:T.surface2, padding:'1px 6px', borderRadius:4, border:`1px solid ${T.border}`, whiteSpace:'nowrap' }}>{v}</span>
                            ))}
                          </div>
                        </td>
                        <td style={{ padding:'12px 14px' }} onClick={()=>onEdit(a)}>
                          <span style={{ background:T.accentBg, color:T.accent, padding:'2px 8px', borderRadius:10, fontSize:11, fontWeight:600 }}>{a.branch}</span>
                        </td>
                        <td style={{ padding:'12px 14px' }} onClick={()=>onEdit(a)}>
                          <span style={{ background:ss.bg, color:ss.text, padding:'2px 8px', borderRadius:10, fontSize:11, fontWeight:600, display:'inline-flex', alignItems:'center', gap:5 }}>
                            <span style={{ width:5, height:5, borderRadius:'50%', background:ss.dot }}/>
                            {a.status}
                          </span>
                        </td>
                        <td style={{ padding:'12px 14px', fontSize:11, color:T.muted, whiteSpace:'nowrap' }}>{a.updatedAt}</td>
                        <td style={{ padding:'12px 14px' }}>
                          <div style={{ display:'flex', gap:5 }}>
                            <button onClick={()=>onEdit(a)} style={btnGhost}>Edit</button>
                            <button onClick={()=>handleDelete(a.id)} style={btnDanger}>Del</button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          {!loading && normalized.length === 0 && (
            <div style={{ padding:40, textAlign:'center', color:T.muted, fontSize:14 }}>
              <div style={{ fontSize:32, marginBottom:10 }}>📝</div>
              Koi article nahi mila. Naya article likho!
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const inputStyle = { background:'#1c2128', border:`1px solid #30363d`, color:'#e6edf3', padding:'8px 12px', borderRadius:6, fontSize:13, outline:'none' }
const btnPrimary = { background:'#2f81f7', color:'#fff', border:'none', padding:'8px 16px', borderRadius:6, cursor:'pointer', fontSize:13, fontWeight:600, fontFamily:'inherit', whiteSpace:'nowrap' }
const btnGhost   = { background:'transparent', color:'#7d8590', border:`1px solid #30363d`, padding:'5px 10px', borderRadius:5, cursor:'pointer', fontSize:12, fontFamily:'inherit', display:'inline-flex', alignItems:'center' }
const btnDanger  = { background:'transparent', color:'#f85149', border:`1px solid rgba(248,81,73,0.3)`, padding:'5px 10px', borderRadius:5, cursor:'pointer', fontSize:12, fontFamily:'inherit', display:'inline-flex', alignItems:'center' }
