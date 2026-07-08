import { useState } from 'react';
import { useStore } from '../../store/index.js';
import UserModal from './UserModal.jsx';

const IconEdit = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const IconTrash = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);

const ROLE_LABEL = { admin: 'Administrador', operator: 'Operador' };

export default function UsersTab() {
  const users       = useStore((s) => s.users);
  const currentUser = useStore((s) => s.user);
  const addUser     = useStore((s) => s.addUser);
  const updateUser  = useStore((s) => s.updateUser);
  const deleteUser  = useStore((s) => s.deleteUser);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing]     = useState(null);

  const openNew  = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (u) => { setEditing(u); setModalOpen(true); };

  const handleSave = (data) => {
    if (editing) updateUser({ ...editing, ...data });
    else addUser(data);
  };

  const handleDelete = (u) => {
    if (u.id === currentUser?.id) {
      alert('No puedes eliminar tu propia cuenta.');
      return;
    }
    if (!confirm(`¿Eliminar al usuario "${u.name}"?`)) return;
    deleteUser(u.id);
  };

  const toggleActive = (u) => {
    if (u.id === currentUser?.id) return;
    updateUser({ ...u, active: !u.active });
  };

  const admins    = users.filter((u) => u.role === 'admin').length;
  const operators = users.filter((u) => u.role === 'operator').length;
  const activos   = users.filter((u) => u.active).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {[
          { label: 'Total usuarios',   value: users.length, accent: '#0ea5e9' },
          { label: 'Administradores',  value: admins,       accent: '#6366f1' },
          { label: 'Activos',          value: activos,      accent: '#10b981' },
        ].map(({ label, value, accent }) => (
          <div key={label} className="stat-card">
            <div style={{ width: 4, borderRadius: 99, background: accent, alignSelf: 'stretch', flexShrink: 0 }} />
            <div>
              <div className="stat-label">{label}</div>
              <div className="stat-value">{value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="card-header">
          <div>
            <div className="section-title">Usuarios del sistema</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              {users.length} usuario(s) · {admins} administrador(es) · {operators} operador(es)
            </div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={openNew}>+ Nuevo usuario</button>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {['Nombre', 'Usuario', 'Rol', 'Estado', 'Acciones'].map((h) => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isMe = u.id === currentUser?.id;
                return (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: 8,
                          background: u.role === 'admin'
                            ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                            : 'linear-gradient(135deg, #0ea5e9, #38bdf8)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0,
                        }}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>
                            {u.name}
                            {isMe && <span style={{ marginLeft: 7, fontSize: 10, fontWeight: 600, color: '#0ea5e9', background: '#e0f2fe', padding: '1px 6px', borderRadius: 99 }}>Tú</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--text-secondary)' }}>
                      {u.username}
                    </td>
                    <td>
                      <span className={u.role === 'admin' ? 'badge badge-purple' : 'badge badge-blue'}>
                        {ROLE_LABEL[u.role] || u.role}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => toggleActive(u)}
                        disabled={isMe}
                        title={isMe ? 'No puedes cambiar tu propio estado' : (u.active ? 'Desactivar' : 'Activar')}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 6,
                          padding: '3px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700,
                          border: 'none', cursor: isMe ? 'default' : 'pointer', transition: 'all .15s',
                          background: u.active ? 'var(--success-bg)' : 'var(--surface-2)',
                          color: u.active ? 'var(--success-text)' : 'var(--text-muted)',
                        }}
                      >
                        <span style={{
                          width: 6, height: 6, borderRadius: '50%',
                          background: u.active ? 'var(--success)' : '#cbd5e1',
                          flexShrink: 0,
                        }} />
                        {u.active ? 'Activo' : 'Inactivo'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(u)} title="Editar">
                          <IconEdit />
                        </button>
                        <button
                          className="btn btn-danger btn-icon btn-sm"
                          onClick={() => handleDelete(u)}
                          disabled={isMe}
                          title={isMe ? 'No puedes eliminarte a ti mismo' : 'Eliminar'}
                        >
                          <IconTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <UserModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
        onSave={handleSave}
        currentUserId={currentUser?.id}
      />
    </div>
  );
}
