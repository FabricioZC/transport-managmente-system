import { useEffect } from 'react';
import { useStore } from './store/index.js';
import LoginPage from './components/auth/LoginPage.jsx';
import AppLayout from './components/layout/AppLayout.jsx';

export default function App() {
  const user        = useStore((s) => s.user);
  const authLoading = useStore((s) => s.authLoading);
  const initAuth    = useStore((s) => s.initAuth);

  useEffect(() => {
    initAuth();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (authLoading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', background: '#f4f6fb',
        fontFamily: 'var(--font-ui)', color: '#64748b', fontSize: 14,
      }}>
        Cargando...
      </div>
    );
  }

  return user ? <AppLayout /> : <LoginPage />;
}
