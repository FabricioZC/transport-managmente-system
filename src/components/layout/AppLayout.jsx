import { useState, useEffect } from 'react';
import { useStore } from '../../store/index.js';
import SchedulingTab from '../scheduling/SchedulingTab.jsx';
import ControlTab from '../control/ControlTab.jsx';
import CatalogsTab from '../catalogs/CatalogsTab.jsx';
import UsersTab from '../users/UsersTab.jsx';

// ── Icons ─────────────────────────────────────────────────────
const IconCalendar = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
const IconChart = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
  </svg>
);
const IconSettings = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
);
const IconUsers = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const IconLogout = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);
const IconChevronLeft = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);
const IconChevronRight = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);

// ── Breakpoint hook ───────────────────────────────────────────
function useBreakpoint() {
  const get = () => {
    const w = window.innerWidth;
    return w < 768 ? 'mobile' : w < 1100 ? 'tablet' : 'desktop';
  };
  const [bp, setBp] = useState(get);
  useEffect(() => {
    const h = () => setBp(get());
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);
  return bp;
}

// ── Nav items ─────────────────────────────────────────────────
const NAV = [
  { id: 'programacion', label: 'Programación', short: 'Prog.',    Icon: IconCalendar, desc: 'Servicios',   adminOnly: false },
  { id: 'control',      label: 'Control',       short: 'Control',  Icon: IconChart,    desc: 'Facturación', adminOnly: false },
  { id: 'catalogos',    label: 'Catálogos',     short: 'Catálog.', Icon: IconSettings, desc: 'Gestión',     adminOnly: false },
  { id: 'usuarios',     label: 'Usuarios',      short: 'Usuarios', Icon: IconUsers,    desc: 'Accesos',     adminOnly: true  },
];

// ── Main component ────────────────────────────────────────────
export default function AppLayout() {
  const user   = useStore((s) => s.user);
  const logout = useStore((s) => s.logout);

  const [activeTab, setActiveTab] = useState('programacion');
  const [collapsed, setCollapsed] = useState(false);

  const bp = useBreakpoint();
  const isMobile = bp === 'mobile';

  // Auto-collapse sidebar on tablet, expand on desktop
  useEffect(() => {
    if (bp === 'tablet')  setCollapsed(true);
    if (bp === 'desktop') setCollapsed(false);
  }, [bp]);

  const navItems = NAV.filter((n) => !n.adminOnly || user?.role === 'admin');
  const activeNav = NAV.find((n) => n.id === activeTab);

  const renderContent = () => {
    if (activeTab === 'programacion') return <SchedulingTab />;
    if (activeTab === 'control')      return <ControlTab />;
    if (activeTab === 'catalogos')    return <CatalogsTab />;
    if (activeTab === 'usuarios')     return <UsersTab />;
    return null;
  };

  // ── Mobile layout ─────────────────────────────────────────
  if (isMobile) {
    return (
      <div style={mob.root}>
        {/* Mobile TopBar */}
        <header style={mob.topbar}>
          <div style={mob.brand}>TransZumo</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={mob.userName}>{user?.name}</span>
            <div style={mob.avatar}>{user?.name?.[0] || 'U'}</div>
            <button onClick={logout} style={mob.logoutBtn} title="Cerrar sesión">
              <IconLogout />
            </button>
          </div>
        </header>

        {/* Scrollable content */}
        <div style={mob.content}>
          {renderContent()}
        </div>

        {/* Bottom navigation */}
        <nav className="bottom-nav">
          <div
            className="bottom-nav-inner"
            style={{ gridTemplateColumns: `repeat(${navItems.length}, 1fr)` }}
          >
            {navItems.map(({ id, short, Icon }) => (
              <button
                key={id}
                className={`bottom-nav-btn${activeTab === id ? ' active' : ''}`}
                onClick={() => setActiveTab(id)}
              >
                <Icon />
                <span className="bottom-nav-label">{short}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    );
  }

  // ── Desktop / Tablet layout ───────────────────────────────
  return (
    <div style={desk.root}>
      {/* Sidebar */}
      <aside style={{ ...desk.sidebar, width: collapsed ? 60 : 220 }}>
        {/* Brand */}
        <div style={desk.brand}>
          {!collapsed && (
            <div>
              <div style={desk.brandText}>TransZumo</div>
              <div style={desk.brandSub}>Gestión de Transporte</div>
            </div>
          )}
        </div>

        <div style={desk.divider} />

        {/* Nav */}
        <nav style={desk.nav}>
          {navItems.map(({ id, label, Icon, desc }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                style={{ ...desk.navItem, ...(active ? desk.navItemActive : {}) }}
                title={collapsed ? label : ''}
              >
                <span style={{ ...desk.navIcon, color: active ? '#7dd3fc' : '#6e8fa8' }}>
                  <Icon />
                </span>
                {!collapsed && (
                  <div style={desk.navLabels}>
                    <span style={{ ...desk.navLabel, ...(active ? desk.navLabelActive : {}) }}>{label}</span>
                    <span style={desk.navDesc}>{desc}</span>
                  </div>
                )}
                {active && <div style={desk.activeBar} />}
              </button>
            );
          })}
        </nav>

        <div style={desk.sidebarBottom}>
          <div style={desk.divider} />

          <button
            onClick={() => setCollapsed((p) => !p)}
            style={desk.collapseBtn}
            title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
          >
            {collapsed
              ? <IconChevronRight />
              : <><IconChevronLeft /><span>Colapsar</span></>
            }
          </button>

          <div style={desk.userSection}>
            <div style={desk.avatar}>{user?.name?.[0] || 'U'}</div>
            {!collapsed && (
              <>
                <div style={desk.userInfo}>
                  <div style={desk.userName}>{user?.name}</div>
                  <div style={desk.userRole}>{user?.role === 'admin' ? 'Administrador' : 'Operador'}</div>
                </div>
                <button onClick={logout} style={desk.logoutBtn} title="Cerrar sesión">
                  <IconLogout />
                </button>
              </>
            )}
          </div>

          {collapsed && (
            <button onClick={logout} style={{ ...desk.collapseBtn, marginTop: 4 }} title="Cerrar sesión">
              <IconLogout />
            </button>
          )}
        </div>
      </aside>

      {/* Main area */}
      <main style={desk.main}>
        <div style={desk.topbar}>
          <div>
            <div style={desk.topbarTitle}>{activeNav?.label}</div>
            <div style={desk.topbarSub}>
              {new Date().toLocaleDateString('es-CR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
          <span style={desk.topbarBadge}>Demo · localStorage</span>
        </div>

        <div style={desk.content}>
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

// ── Mobile styles ─────────────────────────────────────────────
const mob = {
  root: {
    display: 'flex', flexDirection: 'column',
    height: '100dvh', background: 'var(--bg)', overflow: 'hidden',
  },
  topbar: {
    background: '#0b1322', borderBottom: '1px solid #1e2d45',
    padding: '11px 16px', display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', flexShrink: 0,
  },
  brand: {
    fontFamily: 'var(--font-brand)', fontSize: 16, fontWeight: 800,
    color: '#f1f5f9', letterSpacing: '-.2px',
  },
  userName: {
    fontSize: 12, fontWeight: 600, color: '#8fafc6',
    maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  avatar: {
    width: 28, height: 28, background: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
    borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 11, fontWeight: 800, color: '#fff', flexShrink: 0,
  },
  logoutBtn: {
    background: '#111e32', border: '1px solid #1e2d45', cursor: 'pointer',
    color: '#7a96b4', padding: '6px 8px', borderRadius: 7,
    display: 'flex', alignItems: 'center',
  },
  content: {
    flex: 1, overflow: 'auto', padding: '14px 12px',
    paddingBottom: 'calc(68px + env(safe-area-inset-bottom, 0px))',
  },
};

// ── Desktop / Tablet styles ───────────────────────────────────
const desk = {
  root:    { display: 'flex', height: '100vh', overflow: 'hidden' },
  sidebar: {
    background: '#0b1322', display: 'flex', flexDirection: 'column',
    flexShrink: 0, transition: 'width .22s ease', overflow: 'hidden',
    borderRight: '1px solid #1e2d45',
  },
  brand:     { display: 'flex', alignItems: 'center', padding: '20px 16px 16px', flexShrink: 0 },
  brandText: { fontFamily: 'var(--font-brand)', fontSize: 17, fontWeight: 800, color: '#f1f5f9', letterSpacing: '-.2px', whiteSpace: 'nowrap' },
  brandSub:  { fontSize: 11, color: '#7a9bbb', marginTop: 2 },
  divider:   { height: 1, background: '#1e2d45', margin: '4px 0' },
  nav:       { flex: 1, padding: '10px', display: 'flex', flexDirection: 'column', gap: 3, overflowY: 'auto' },
  navItem: {
    width: '100%', display: 'flex', alignItems: 'center', gap: 11,
    padding: '10px 12px', borderRadius: 7, border: 'none',
    background: 'transparent', cursor: 'pointer', transition: 'background .12s',
    position: 'relative', overflow: 'hidden', fontFamily: 'var(--font-ui)',
  },
  navItemActive:  { background: 'rgba(14,165,233,.12)' },
  navIcon:        { flexShrink: 0, width: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  navLabels:      { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', flex: 1, minWidth: 0 },
  navLabel:       { fontSize: 13.5, fontWeight: 600, color: '#b0cce6', whiteSpace: 'nowrap' },
  navLabelActive: { color: '#7dd3fc' },
  navDesc:        { fontSize: 11, color: '#7a9bbb', marginTop: 1 },
  activeBar:      { position: 'absolute', right: 0, top: '20%', bottom: '20%', width: 3, background: '#0ea5e9', borderRadius: 99 },
  sidebarBottom:  { padding: '10px', flexShrink: 0 },
  collapseBtn: {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    padding: '9px 12px', borderRadius: 7, border: '1px solid #1e2d45',
    background: '#111e32', cursor: 'pointer',
    color: '#7a96b4', fontSize: 12, fontWeight: 600,
    transition: 'background .15s, color .15s', marginBottom: 6,
    fontFamily: 'var(--font-ui)', whiteSpace: 'nowrap',
  },
  userSection: { display: 'flex', alignItems: 'center', gap: 9, padding: '8px 4px' },
  avatar: {
    width: 30, height: 30, background: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
    borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 12, fontWeight: 800, color: '#fff', flexShrink: 0,
  },
  userInfo:  { flex: 1, minWidth: 0 },
  userName:  { fontSize: 12, fontWeight: 600, color: '#b0cce6', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userRole:  { fontSize: 11, color: '#7a9bbb', marginTop: 1 },
  logoutBtn: {
    background: '#111e32', border: '1px solid #1e2d45', cursor: 'pointer',
    color: '#7a96b4', padding: '6px 8px', borderRadius: 6,
    display: 'flex', alignItems: 'center', transition: 'all .15s',
  },
  main:    { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#eef2f7' },
  topbar: {
    background: '#fff', borderBottom: '1px solid #e2e8f0',
    padding: '11px 22px', display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', flexShrink: 0, flexWrap: 'wrap', gap: 8,
  },
  topbarTitle: { fontSize: 15, fontWeight: 700, color: '#0f172a' },
  topbarSub:   { fontSize: 12, color: '#64748b', marginTop: 2, textTransform: 'capitalize' },
  topbarBadge: {
    fontSize: 12, fontWeight: 600, color: '#475569',
    background: '#f1f5f9', border: '1px solid #e2e8f0',
    padding: '3px 9px', borderRadius: 99, fontFamily: 'var(--font-mono)',
    whiteSpace: 'nowrap',
  },
  content: { flex: 1, overflow: 'auto', padding: 18 },
};
