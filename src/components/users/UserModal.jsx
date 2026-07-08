import { useState, useEffect } from 'react';
import Modal from '../shared/Modal.jsx';

const EMPTY = { name: '', username: '', password: '', role: 'operator', active: true };

export default function UserModal({ open, onClose, editing, onSave, currentUserId }) {
  const [form, setForm]         = useState(EMPTY);
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');

  const isEditing = !!editing;

  useEffect(() => {
    if (open) {
      setError('');
      setShowPass(false);
      setForm(editing ? { ...editing, password: '' } : EMPTY);
    }
  }, [open, editing]);

  const set = (field, val) => setForm((p) => ({ ...p, [field]: val }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.username.trim()) {
      setError('El nombre y el usuario son obligatorios.');
      return;
    }
    if (!isEditing && !form.password) {
      setError('La contraseña es obligatoria para usuarios nuevos.');
      return;
    }

    const data = { ...form };
    // Si está editando y dejó el campo vacío, conservar la contraseña anterior
    if (isEditing && !form.password) {
      data.password = editing.password;
    }

    onSave(data);
    onClose();
  };

  const IconEye = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  );
  const IconEyeOff = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar usuario' : 'Nuevo usuario'}
      maxWidth={480}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" form="form-user" className="btn btn-primary">
            {isEditing ? 'Guardar cambios' : 'Crear usuario'}
          </button>
        </>
      }
    >
      <form id="form-user" onSubmit={handleSubmit}>
        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', borderRadius: 8, padding: '9px 13px', fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        <div className="form-grid fg-2">
          <div className="form-group col-span-2">
            <label className="form-label">Nombre completo</label>
            <input className="form-control" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Nombre visible en el sistema" required />
          </div>

          <div className="form-group">
            <label className="form-label">Usuario</label>
            <input className="form-control" value={form.username} onChange={(e) => set('username', e.target.value.toLowerCase().replace(/\s/g, ''))} placeholder="nombre de usuario" required autoComplete="off" />
          </div>

          <div className="form-group">
            <label className="form-label">Rol</label>
            <select className="form-control" value={form.role} onChange={(e) => set('role', e.target.value)}>
              <option value="operator">Operador</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          <div className="form-group col-span-2" style={{ position: 'relative' }}>
            <label className="form-label">
              Contraseña {isEditing && <span style={{ fontWeight: 400, color: 'var(--text-muted)', textTransform: 'none', letterSpacing: 0 }}>— dejar vacío para no cambiarla</span>}
            </label>
            <input
              className="form-control"
              type={showPass ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => set('password', e.target.value)}
              placeholder={isEditing ? 'Nueva contraseña (opcional)' : 'Contraseña'}
              autoComplete="new-password"
              style={{ paddingRight: 42 }}
            />
            <button type="button" onClick={() => setShowPass((p) => !p)} tabIndex={-1}
              style={{ position: 'absolute', right: 11, bottom: 10, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 2 }}>
              {showPass ? <IconEyeOff /> : <IconEye />}
            </button>
          </div>

          <div className="form-group col-span-2">
            <label style={{ display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)}
                disabled={editing?.id === currentUserId} />
              Usuario activo
              {editing?.id === currentUserId && (
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>(no puedes desactivar tu propia cuenta)</span>
              )}
            </label>
          </div>
        </div>
      </form>
    </Modal>
  );
}
