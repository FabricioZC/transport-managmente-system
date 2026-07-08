import { useState, useEffect } from 'react';
import { useStore } from '../../store/index.js';

function useIsMobile(bp = 768) {
  const [v, setV] = useState(() => window.innerWidth < bp);
  useEffect(() => {
    const h = () => setV(window.innerWidth < bp);
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, [bp]);
  return v;
}

export default function LoginPage() {
  const login = useStore((s) => s.login);
  const [form, setForm]         = useState({ username: '', password: '' });
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);
  const isMobile = useIsMobile(768);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const ok = await login(form.username.trim(), form.password);
    if (!ok) {
      setError('Usuario o contraseña incorrectos.');
      setLoading(false);
    }
  };

  const formBody = (
    <>
      {error && <div style={s.errorBox}>{error}</div>}

      <div style={s.demoHint}>
        <strong>Demo:</strong> admin / admin123 &nbsp;·&nbsp; demo / demo123
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 6 }}>
        <div className="form-group">
          <label className="form-label" htmlFor="login-user">Usuario</label>
          <input
            id="login-user"
            className="form-control"
            type="text"
            placeholder="nombre de usuario"
            value={form.username}
            onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
            autoFocus
            required
          />
        </div>

        <div className="form-group" style={{ position: 'relative' }}>
          <label className="form-label" htmlFor="login-pass">Contraseña</label>
          <input
            id="login-pass"
            className="form-control"
            type={showPass ? 'text' : 'password'}
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            required
            style={{ paddingRight: 44 }}
          />
          <button
            type="button"
            onClick={() => setShowPass((p) => !p)}
            style={s.eyeBtn}
            tabIndex={-1}
            aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {showPass ? <IconEyeOff /> : <IconEye />}
          </button>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ marginTop: 4, padding: '13px', fontSize: 15, justifyContent: 'center', borderRadius: 10 }}
        >
          {loading ? 'Verificando...' : 'Ingresar'}
        </button>
      </form>
    </>
  );

  /* ── Mobile layout ───────────────────────────────────────── */
  if (isMobile) {
    return (
      <div style={mob.root}>
        {/* Top brand strip */}
        <div style={mob.header}>
          <div style={mob.brandRow}>
            <div style={mob.brand}>TransZumo</div>
            <div style={mob.brandLine} />
          </div>
        </div>

        {/* Form area */}
        <div style={mob.body}>
          <div style={mob.card}>
            <div style={{ marginBottom: 24 }}>
              <h2 style={s.formTitle}>Bienvenido</h2>
              <p style={s.formSubtitle}>Ingresa tus credenciales para continuar.</p>
            </div>
            {formBody}
          </div>
        </div>
      </div>
    );
  }

  /* ── Desktop layout ──────────────────────────────────────── */
  return (
    <div style={s.root}>
      {/* Left decorative panel */}
      <div style={s.left}>
        <svg style={s.grid} xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(14,165,233,0.05)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
        <div style={s.glow} />
        <div style={s.leftContent}>
          <div style={s.brandName}>TransZumo</div>
          <div style={s.brandLine} />
        </div>
        <div style={s.leftFooter}>
          <span style={s.version}>v2.0</span>
        </div>
      </div>

      {/* Right form panel */}
      <div style={s.right}>
        <div style={s.formCard}>
          <div style={{ marginBottom: 32 }}>
            <h2 style={s.formTitle}>Bienvenido</h2>
            <p style={s.formSubtitle}>Ingresa tus credenciales para continuar.</p>
          </div>
          {formBody}
        </div>
      </div>
    </div>
  );
}

const IconEye = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);
const IconEyeOff = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

/* ── Mobile styles ───────────────────────────────────────────── */
const mob = {
  root: {
    display: 'flex', flexDirection: 'column',
    minHeight: '100dvh', background: '#f4f6fb',
    fontFamily: 'var(--font-ui)',
  },
  header: {
    background: '#07101f',
    padding: '32px 24px 28px',
    flexShrink: 0,
  },
  brandRow: {
    display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
  },
  brand: {
    fontFamily: 'var(--font-brand)',
    fontSize: 34, fontWeight: 800,
    color: '#e2eaf3', letterSpacing: '-0.5px', lineHeight: 1,
    marginBottom: 12,
  },
  brandLine: {
    width: 32, height: 2,
    background: '#0ea5e9', borderRadius: 99,
  },
  body: {
    flex: 1, display: 'flex', alignItems: 'flex-start',
    justifyContent: 'center', padding: '28px 16px 40px',
  },
  card: {
    background: '#ffffff', borderRadius: 16,
    border: '1px solid #e2e8f0',
    padding: '28px 22px',
    width: '100%', maxWidth: 440,
    boxShadow: '0 4px 24px rgba(0,0,0,.06)',
  },
};

/* ── Desktop styles ──────────────────────────────────────────── */
const s = {
  root: {
    display: 'flex', height: '100vh', overflow: 'hidden',
    fontFamily: 'var(--font-ui)',
  },
  left: {
    flex: '0 0 44%', background: '#07101f',
    display: 'flex', flexDirection: 'column',
    position: 'relative', overflow: 'hidden',
  },
  grid:    { position: 'absolute', inset: 0, pointerEvents: 'none' },
  glow: {
    position: 'absolute', top: '38%', left: '50%',
    transform: 'translate(-50%, -50%)', width: 360, height: 360,
    background: 'radial-gradient(circle, rgba(14,165,233,0.08) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  leftContent: {
    flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
    padding: '0 52px', position: 'relative', zIndex: 1,
  },
  brandName: {
    fontFamily: 'var(--font-brand)', fontSize: 46, fontWeight: 800,
    color: '#e2eaf3', letterSpacing: '-1px', lineHeight: 1, marginBottom: 18,
  },
  brandLine: { width: 36, height: 2, background: '#0ea5e9', borderRadius: 99, marginBottom: 18 },
  leftFooter: { padding: '20px 52px', position: 'relative', zIndex: 1 },
  version:    { fontSize: 11, color: '#1a3044', fontFamily: 'var(--font-mono)' },
  right: {
    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#f4f6fb', padding: 32,
  },
  formCard: {
    background: '#ffffff', borderRadius: 16,
    border: '1px solid #e2e8f0', padding: '40px 36px',
    width: '100%', maxWidth: 390,
    boxShadow: '0 4px 24px rgba(0,0,0,.06)',
  },
  formTitle:    { fontSize: 24, fontWeight: 800, color: '#0f172a', fontFamily: 'var(--font-brand)', marginBottom: 6 },
  formSubtitle: { fontSize: 14, color: '#475569' },
  errorBox: {
    background: '#fef2f2', border: '1px solid #fecaca',
    color: '#991b1b', borderRadius: 8,
    padding: '10px 14px', fontSize: 14, marginBottom: 16,
  },
  demoHint: {
    background: '#f0f9ff', border: '1px solid #bae6fd',
    color: '#075985', borderRadius: 8,
    padding: '9px 13px', fontSize: 13, marginBottom: 6,
  },
  eyeBtn: {
    position: 'absolute', right: 11, bottom: 11,
    background: 'none', border: 'none', cursor: 'pointer',
    display: 'flex', alignItems: 'center', padding: 2,
  },
};
