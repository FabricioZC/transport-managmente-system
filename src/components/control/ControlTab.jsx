import { useState, useMemo } from 'react';
import { useStore } from '../../store/index.js';
import { formatDate, formatMoney, firstOfMonth, lastOfMonth } from '../../utils/format.js';
import { statusBadge } from '../shared/Badge.jsx';
import ControlModal from './ControlModal.jsx';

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

export default function ControlTab() {
  const control        = useStore((s) => s.control);
  const controlYear    = useStore((s) => s.controlYear);
  const setControlYear = useStore((s) => s.setControlYear);
  const deleteControl  = useStore((s) => s.deleteControl);

  const [cfDesde,   setCfDesde]   = useState(firstOfMonth(controlYear));
  const [cfHasta,   setCfHasta]   = useState(lastOfMonth(controlYear));
  const [cfAgencia, setCfAgencia] = useState('');
  const [cfStatus,  setCfStatus]  = useState('');
  const [cfFactura, setCfFactura] = useState('');
  const [editing,   setEditing]   = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const years = useMemo(() => {
    const set = new Set([new Date().getFullYear()]);
    Object.keys(localStorage).forEach((k) => {
      const m = k.match(/^control_(\d{4})$/); if (m) set.add(Number(m[1]));
    });
    return [...set].sort();
  }, [control]);

  const filtered = useMemo(() => control.filter((f) => {
    const okDate = (!cfDesde || f.fecha >= cfDesde) && (!cfHasta || f.fecha <= cfHasta);
    const okAg   = !cfAgencia || String(f.agencia || '').toLowerCase() === cfAgencia.toLowerCase();
    const okSt   = !cfStatus  || String(f.status  || '').toUpperCase().includes(cfStatus);
    const okFa   = !cfFactura || (cfFactura === 'SF'
      ? String(f.factura || '').toUpperCase() === 'SF'
      : String(f.factura || '').toUpperCase() !== 'SF');
    return okDate && okAg && okSt && okFa;
  }), [control, cfDesde, cfHasta, cfAgencia, cfStatus, cfFactura]);

  const forTotals = filtered.filter((f) => String(f.status || '').toUpperCase() !== 'ANULADA');
  const totSub = forTotals.reduce((a, b) => a + (Number(b.subtotal) || 0), 0);
  const totIva = forTotals.reduce((a, b) => a + (Number(b.iva) || 0), 0);
  const totTot = forTotals.reduce((a, b) => a + (Number(b.total) || 0), 0);

  const uniqueAgencias = [...new Set(control.map((r) => r.agencia).filter(Boolean))].sort();

  const openEdit    = (r) => { setEditing(r); setModalOpen(true); };
  const handleDelete = (id) => { if (!confirm('¿Eliminar este registro?')) return; deleteControl(id); };
  const clearFilters = () => {
    setCfDesde(firstOfMonth(controlYear)); setCfHasta(lastOfMonth(controlYear));
    setCfAgencia(''); setCfStatus(''); setCfFactura('');
  };

  const COLS = ['Fecha','Agencia','Servicio','Ruta','Pasajero','PAX','Subtotal','IVA','Total','Factura','Status','Acciones'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Stats */}
      <div className="stats-grid">
        <StatCard label="Registros"      value={filtered.length}    accent="#0ea5e9" />
        <StatCard label="Subtotal"       value={formatMoney(totSub)} accent="#10b981" />
        <StatCard label="IVA"            value={formatMoney(totIva)} accent="#f59e0b" />
        <StatCard label="Total facturado" value={formatMoney(totTot)} accent="#6366f1" />
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="flex items-center justify-between mb-3">
          <div className="section-title">Filtros</div>
          <div className="flex gap-2 items-center">
            <label className="form-label" style={{ marginBottom: 0 }}>Año</label>
            <select className="form-control" style={{ width: 'auto' }} value={controlYear} onChange={(e) => setControlYear(Number(e.target.value))}>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Limpiar</button>
          </div>
        </div>
        <div className="form-grid fg-4">
          <div className="form-group">
            <label className="form-label">Desde</label>
            <input className="form-control" type="date" value={cfDesde} onChange={(e) => setCfDesde(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Hasta</label>
            <input className="form-control" type="date" value={cfHasta} onChange={(e) => setCfHasta(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Agencia</label>
            <select className="form-control" value={cfAgencia} onChange={(e) => setCfAgencia(e.target.value)}>
              <option value="">Todas</option>
              {uniqueAgencias.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-control" value={cfStatus} onChange={(e) => setCfStatus(e.target.value)}>
              <option value="">Todos</option>
              <option value="PENDIENTE">Pendiente</option>
              <option value="PAGADO">Pagado</option>
              <option value="POR FACTURAR">Por facturar</option>
              <option value="ANULADA">Anulada</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Factura</label>
            <select className="form-control" value={cfFactura} onChange={(e) => setCfFactura(e.target.value)}>
              <option value="">Todas</option>
              <option value="SF">Sin factura</option>
              <option value="CON">Con factura</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="card-header">
          <div>
            <div className="section-title">Control servicios diarios {controlYear}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              {filtered.length} registro(s) — totales excluyen anuladas
            </div>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>{COLS.map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={12} className="empty-state">No hay registros para los filtros seleccionados</td></tr>
              ) : (
                filtered.map((f) => (
                  <tr key={f.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>{formatDate(f.fecha)}</td>
                    <td><span className="badge badge-yellow">{f.agencia || '—'}</span></td>
                    <td><span className="badge badge-blue">{f.servicio || '—'}</span></td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      {f.pickUp || '—'}
                      <span style={{ color: 'var(--text-muted)', margin: '0 5px' }}>→</span>
                      {f.dropOff || '—'}
                    </td>
                    <td style={{ fontWeight: 600 }}>{f.nombre || '—'}</td>
                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)' }}>{f.pax || 0}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 14 }}>{formatMoney(f.subtotal)}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--text-muted)' }}>{(Number(f.iva) || 0) > 0 ? formatMoney(f.iva) : '—'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700 }}>{formatMoney(f.total)}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>{f.factura || 'SF'}</td>
                    <td><span className={statusBadge(f.status)}>{f.status || 'PENDIENTE'}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(f)} title="Editar"><IconEdit /></button>
                        <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(f.id)} title="Eliminar"><IconTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {filtered.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={6} style={{ color: 'var(--text-muted)', fontSize: 13 }}>Totales (excl. anuladas)</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{formatMoney(totSub)}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{formatMoney(totIva)}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--success)', fontSize: 15 }}>{formatMoney(totTot)}</td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      <ControlModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className="stat-card">
      <div style={{ width: 4, borderRadius: 99, background: accent, alignSelf: 'stretch', flexShrink: 0 }} />
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  );
}
