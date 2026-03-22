import { T } from '../theme'
import { BRANCHES } from '../data'

const NAV = [
  { id: 'list',   icon: '≡', label: 'All Articles' },
  { id: 'new',    icon: '+', label: 'New Article'  },
  { id: 'media',  icon: '▣', label: 'Media Library'},
]

export default function Sidebar({ view, onNav, onNewArticle, collapsed, onToggle }) {
  return (
    <div style={{
      width: collapsed ? 56 : 220,
      background: T.surface,
      borderRight: `1px solid ${T.border}`,
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      transition: 'width 0.2s',
      overflow: 'hidden',
    }}>
      {/* Logo */}
      <div style={{ padding: '16px 14px 12px', borderBottom: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', gap: 9 }}>
        <div style={{ width: 28, height: 28, background: `linear-gradient(135deg,${T.accent},${T.purple})`, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: 13, flexShrink: 0 }}>Q</div>
        {!collapsed && (
          <div>
            <div style={{ fontWeight: 800, fontSize: 13, color: T.heading, letterSpacing: '-0.3px' }}>QuickRevise</div>
            <div style={{ fontSize: 10, color: T.muted }}>CMS PORTAL</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 3 }}>
        {NAV.map(n => (
          <NavItem
            key={n.id}
            icon={n.icon}
            label={n.label}
            active={view === n.id || (view === 'editor' && n.id === 'new')}
            collapsed={collapsed}
            onClick={() => n.id === 'new' ? onNewArticle() : onNav(n.id)}
          />
        ))}

        {!collapsed && (
          <>
            <div style={{ padding: '12px 10px 5px', marginTop: 8 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: T.muted, textTransform: 'uppercase', letterSpacing: '.08em' }}>Branches</div>
            </div>
            {BRANCHES.map(b => (
              <NavItem key={b.id} icon={b.icon} label={b.short} collapsed={false} onClick={() => {}} small />
            ))}
          </>
        )}
      </nav>

      {/* Collapse toggle */}
      <div style={{ padding: '10px 8px', borderTop: `1px solid ${T.border}` }}>
        <button onClick={onToggle} style={{ width: '100%', background: T.surface2, border: `1px solid ${T.border}`, borderRadius: 6, color: T.muted, padding: '7px', cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          {collapsed ? '▶' : '◀'}
          {!collapsed && <span style={{ fontSize: 11 }}>Collapse</span>}
        </button>
      </div>

      {/* User */}
      {!collapsed && (
        <div style={{ padding: '12px 14px', borderTop: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: `linear-gradient(135deg,${T.purple},${T.accent})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff', flexShrink: 0 }}>TK</div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: T.heading }}>Tushar Kant</div>
            <div style={{ fontSize: 10, color: T.muted }}>Superadmin</div>
          </div>
        </div>
      )}
    </div>
  )
}

function NavItem({ icon, label, active, collapsed, onClick, small }) {
  return (
    <div onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: collapsed ? '9px 0' : '8px 10px',
      justifyContent: collapsed ? 'center' : 'flex-start',
      borderRadius: 6, cursor: 'pointer',
      background: active ? T.accentBg : 'transparent',
      color: active ? T.accent : T.muted,
      fontWeight: active ? 600 : 400,
      fontSize: small ? 12 : 13,
      transition: 'all .15s',
    }}
    onMouseEnter={e => { if (!active) e.currentTarget.style.background = T.surface2 }}
    onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
    title={collapsed ? label : undefined}
    >
      <span style={{ fontSize: small ? 13 : 15, flexShrink: 0 }}>{icon}</span>
      {!collapsed && <span>{label}</span>}
    </div>
  )
}
