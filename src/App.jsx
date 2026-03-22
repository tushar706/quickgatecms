import { useState, useEffect } from 'react'
import { T } from './theme'
import Sidebar from './components/Sidebar'
import ArticleList from './components/ArticleList'
import ArticleEditor from './components/ArticleEditor'
import MediaLibrary from './components/MediaLibrary'
import { fetchArticles, saveArticle, deleteArticle } from './utils/supabase'

export default function App() {
  const [view,        setView]      = useState('list')
  const [articles,    setArticles]  = useState([])
  const [loading,     setLoading]   = useState(true)
  const [editing,     setEditing]   = useState(null)
  const [sidebarOpen, setSidebar]   = useState(true)
  const [mobileMenu,  setMobileMenu]= useState(false)
  const [isMobile,    setIsMobile]  = useState(false)
  const [toast,       setToast]     = useState(null)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  // Load articles from Supabase
  useEffect(() => {
    loadArticles()
  }, [])

  const loadArticles = async () => {
    setLoading(true)
    try {
      const { data } = await fetchArticles()
      setArticles(data)
    } catch (err) {
      showToast('Error loading articles: ' + err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const openNew  = () => { setEditing(null); setView('editor') }
  const openEdit = (a) => { setEditing(a);   setView('editor') }
  const openList = () => { setEditing(null); setView('list');  loadArticles() }

  const handleSave = async (data) => {
    try {
      await saveArticle(data, editing?.id || null)
      showToast(data.status === 'PUBLISHED' ? '🎉 Article Published!' : '✅ Article Saved!')
      openList()
    } catch (err) {
      showToast('Error saving: ' + err.message, 'error')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this article?')) return
    try {
      await deleteArticle(id)
      setArticles(prev => prev.filter(a => a.id !== id))
      showToast('🗑 Article deleted')
    } catch (err) {
      showToast('Error deleting: ' + err.message, 'error')
    }
  }

  return (
    <div style={{ display:'flex', height:'100vh', background:T.bg, fontFamily:"'Inter',system-ui,sans-serif", color:T.text, overflow:'hidden' }}>
      <style>{`
        * { box-sizing:border-box; margin:0; padding:0; }
        body { overflow:hidden; }
        input, textarea, select { font-family:'Inter',system-ui,sans-serif; font-size:16px; }
        input:focus, textarea:focus, select:focus { border-color:#2f81f7 !important; outline:none; }
        ::-webkit-scrollbar { width:5px; height:5px; }
        ::-webkit-scrollbar-thumb { background:#30363d; border-radius:3px; }
        select option { background:#1c2128; color:#e6edf3; }
        input::placeholder, textarea::placeholder { color:#7d8590; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideIn { from{transform:translateX(-100%)} to{transform:translateX(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .fade-up { animation:fadeUp .2s ease forwards; }
        .slide-in { animation:slideIn .25s ease forwards; }
      `}</style>

      {/* Desktop Sidebar */}
      {!isMobile && (
        <Sidebar
          view={view}
          onNav={(v) => v === 'media' ? setView('media') : setView(v)}
          onNewArticle={openNew}
          collapsed={!sidebarOpen}
          onToggle={() => setSidebar(p => !p)}
        />
      )}

      {/* Mobile sidebar overlay */}
      {isMobile && mobileMenu && (
        <div style={{ position:'fixed', inset:0, zIndex:400, display:'flex' }}>
          <div className="slide-in" style={{ width:260, background:T.surface, borderRight:`1px solid ${T.border}`, height:'100%', overflow:'auto', flexShrink:0 }}>
            <Sidebar
              view={view}
              onNav={(v) => { v === 'media' ? setView('media') : setView(v); setMobileMenu(false) }}
              onNewArticle={() => { openNew(); setMobileMenu(false) }}
              collapsed={false}
              onToggle={() => setMobileMenu(false)}
            />
          </div>
          <div style={{ flex:1, background:'rgba(0,0,0,0.6)' }} onClick={() => setMobileMenu(false)} />
        </div>
      )}

      {/* Main Content */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 }}>
        {/* Topbar */}
        <div style={{ height:50, background:T.surface, borderBottom:`1px solid ${T.border}`, display:'flex', alignItems:'center', padding:'0 12px', gap:10, flexShrink:0 }}>
          {isMobile && (
            <button onClick={() => setMobileMenu(true)}
              style={{ background:'none', border:`1px solid ${T.border}`, borderRadius:7, padding:'6px 10px', color:T.text, cursor:'pointer', fontSize:16, flexShrink:0 }}>
              ☰
            </button>
          )}
          <div style={{ fontSize:14, fontWeight:700, color:T.heading, flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {view === 'list' ? 'All Articles' : view === 'editor' ? (editing ? 'Edit Article' : 'New Article') : 'Media Library'}
          </div>
          {view === 'list' && (
            <button onClick={openNew} style={primaryBtn}>{isMobile ? '+' : '+ New Article'}</button>
          )}
        </div>

        {/* View */}
        <div style={{ flex:1, overflow:'hidden', display:'flex' }}>
          {view === 'list' && (
            loading ? (
              <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', color:T.muted, fontSize:14 }}>
                Loading articles...
              </div>
            ) : (
              <ArticleList articles={articles} onNew={openNew} onEdit={openEdit} onDelete={handleDelete} isMobile={isMobile} />
            )
          )}
          {view === 'editor' && (
            <ArticleEditor article={editing} onSave={handleSave} onBack={openList} isMobile={isMobile} />
          )}
          {view === 'media' && (
            <div style={{ flex:1, overflow:'auto', padding:'20px 16px' }}>
              <h1 style={{ fontSize:18, fontWeight:800, color:T.heading, marginBottom:20 }}>Media Library</h1>
              <MediaLibrary
                onInsert={(url) => { navigator.clipboard.writeText(url).then(() => showToast('URL copied!')).catch(() => {}) }}
                onClose={() => {}}
                uploadFolder="general"
              />
            </div>
          )}
        </div>
      </div>

      {/* Toast notification */}
      {toast && (
        <div style={{
          position:'fixed', bottom:24, right:24, zIndex:999,
          background: toast.type === 'error' ? '#2d1414' : '#1a2e1a',
          border: `1px solid ${toast.type === 'error' ? '#f85149' : '#3fb950'}`,
          color: toast.type === 'error' ? '#f85149' : '#3fb950',
          padding:'12px 20px', borderRadius:10, fontSize:13, fontWeight:600,
          animation:'toastIn .3s ease forwards', boxShadow:'0 4px 20px rgba(0,0,0,.4)'
        }}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}

const primaryBtn = { background:'#2f81f7', color:'#fff', border:'none', padding:'7px 14px', borderRadius:6, cursor:'pointer', fontSize:13, fontWeight:600, fontFamily:'inherit', whiteSpace:'nowrap' }
