import { useState, useMemo } from 'react';
import { useStore } from '../../store/index.js';
import { formatDate, formatMoney, todayLocal } from '../../utils/format.js';
import { exportServiciosCSV } from '../../utils/csv.js';
import { unitBadge } from '../shared/Badge.jsx';
import ServiceModal from './ServiceModal.jsx';
import SummaryModal from './SummaryModal.jsx';

// SVG icons inline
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

function SortIcon({ field, sortField, sortDir }) {
  if (sortField !== field) return <span style={{ opacity: .25, marginLeft: 4, fontSize: 10 }}>↕</span>;
  return <span style={{ marginLeft: 4, color: 'var(--primary)', fontSize: 10 }}>{sortDir === 'asc' ? '↑' : '↓'}</span>;
}

export default function SchedulingTab() {
  const today = todayLocal();
  const servicios      = useStore((s) => s.servicios);
  const catUnidades    = useStore((s) => s.catUnidades);
  const deleteServicio = useStore((s) => s.deleteServicio);
  const sendToControl  = useStore((s) => s.sendToControl);

  const [desde, setDesde]   = useState(today);
  const [hasta, setHasta]   = useState(today);
  const [buscar, setBuscar] = useState('');
  const [unidad, setUnidad] = useState('');

  const [sortField, setSortField] = useState('hora');
  const [sortDir, setSortDir]     = useState('asc');

  const [selectedIds, setSelectedIds] = useState(new Set());

  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService]     = useState(null);
  const [summaryOpen, setSummaryOpen]           = useState(false);

  const handleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortField(field); setSortDir('asc'); }
  };

  const filtered = useMemo(() => {
    const q = buscar.toLowerCase();
    return servicios.filter((s) => {
      const f = s.fecha || '';
      const okDate = (!desde || f >= desde) && (!hasta || f <= hasta);
      const okUnit = !unidad || s.unidad === unidad;
      const txt = [s.nombrePax, s.recogerEn, s.dejarEn, s.agencia, s.servicio, s.placa, s.chofer]
        .map((x) => String(x || '').toLowerCase()).join(' ');
      return okDate && okUnit && (!q || txt.includes(q));
    });
  }, [servicios, desde, hasta, buscar, unidad]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    const dir = sortDir === 'desc' ? -1 : 1;
    arr.sort((a, b) => {
      if (sortField === 'cantidad' || sortField === 'tarifa')
        return ((Number(a[sortField]) || 0) - (Number(b[sortField]) || 0)) * dir;
      return String(a[sortField] || '').localeCompare(String(b[sortField] || '')) * dir;
    });
    return arr;
  }, [filtered, sortField, sortDir]);

  const visibleIds  = sorted.map((s) => s.id);
  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));

  const stats = useMemo(() => ({
    total:    sorted.length,
    pax:      sorted.reduce((a, s) => a + (Number(s.cantidad) || 0), 0),
    ingresos: sorted.reduce((a, s) => a + (Number(s.tarifa) || 0), 0),
    unidades: new Set(sorted.map((s) => s.unidad).filter(Boolean)).size,
  }), [sorted]);

  const toggleAll = (checked) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) visibleIds.forEach((id) => next.add(id));
      else visibleIds.forEach((id) => next.delete(id));
      return next;
    });
  };

  const toggleOne = (id, checked) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id); else next.delete(id);
      return next;
    });
  };

  const openNew  = () => { setEditingService(null); setServiceModalOpen(true); };
  const openEdit = (s) => { setEditingService(s); setServiceModalOpen(true); };

  const handleDelete = (id) => {
    if (!confirm('¿Eliminar este servicio?')) return;
    deleteServicio(id);
    setSelectedIds((prev) => { const n = new Set(prev); n.delete(id); return n; });
  };

  const handleSendToControl = async () => {
    const ids = selectedIds.size > 0 ? [...selectedIds] : visibleIds;
    if (ids.length === 0) { alert('No hay servicios para enviar.'); return; }
    if (!confirm(`¿Enviar ${ids.length} servicio(s) a Control?`)) return;
    const n = await sendToControl(ids);
    alert(`${n} servicio(s) enviados a Control.`);
  };

  const handleExport = () => {
    const ids  = selectedIds.size > 0 ? [...selectedIds] : visibleIds;
    const rows = servicios.filter((s) => ids.includes(s.id));
    if (rows.length === 0) { alert('No hay servicios para exportar.'); return; }
    exportServiciosCSV(rows, today);
  };

  const handleSummary = () => {
    if (selectedIds.size === 0) { alert('Selecciona al menos un servicio para generar el resumen.'); return; }
    setSummaryOpen(true);
  };

  const COLUMNS = [
    ['fecha', 'Fecha'], ['hora', 'Hora'], ['unidad', 'Unidad'],
    ['chofer', 'Chofer'], ['agencia', 'Agencia'], ['servicio', 'Tipo'],
    ['recogerEn', 'Recoge'], ['dejarEn', 'Deja'],
    ['nombrePax', 'Pasajero'], ['cantidad', 'PAX'], ['tarifa', 'Tarifa'],
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Stats */}
      <div className="stats-grid">
        <StatCard label="Total Servicios"   value={stats.total}              accent="#0ea5e9" />
        <StatCard label="Total Pasajeros"   value={stats.pax}                accent="#10b981" />
        <StatCard label="Ingresos del rango" value={formatMoney(stats.ingresos)} accent="#f59e0b" />
        <StatCard label="Unidades activas"  value={stats.unidades}           accent="#6366f1" />
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="form-grid fg-4">
          <div className="form-group">
            <label className="form-label">Fecha desde</label>
            <input className="form-control" type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Fecha hasta</label>
            <input className="form-control" type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Buscar</label>
            <input className="form-control" type="text" placeholder="Pasajero, agencia, origen, destino..." value={buscar} onChange={(e) => setBuscar(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Unidad</label>
            <select className="form-control" value={unidad} onChange={(e) => setUnidad(e.target.value)}>
              <option value="">Todas las unidades</option>
              {catUnidades.map((u) => <option key={u.id} value={u.nombre}>{u.nombre}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="card-header">
          <div>
            <div className="section-title">Programación de servicios</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              {sorted.length} resultado(s)
              {selectedIds.size > 0 && ` · ${selectedIds.size} seleccionado(s)`}
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button className="btn btn-secondary btn-sm" onClick={handleSummary}>Resumen</button>
            <button className="btn btn-secondary btn-sm" onClick={handleExport}>Exportar CSV</button>
            <button className="btn btn-secondary btn-sm" onClick={handleSendToControl}>Enviar a Control</button>
            <button className="btn btn-primary btn-sm" onClick={openNew}>+ Nuevo Servicio</button>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th style={{ width: 40, textAlign: 'center' }}>
                  <input type="checkbox" checked={allSelected} onChange={(e) => toggleAll(e.target.checked)} />
                </th>
                {COLUMNS.map(([f, label]) => (
                  <th key={f} data-sort={f} onClick={() => handleSort(f)}>
                    {label}<SortIcon field={f} sortField={sortField} sortDir={sortDir} />
                  </th>
                ))}
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr><td colSpan={13} className="empty-state">No hay servicios para los filtros seleccionados</td></tr>
              ) : (
                sorted.map((s) => (
                  <tr key={s.id}>
                    <td style={{ textAlign: 'center' }}>
                      <input type="checkbox" checked={selectedIds.has(s.id)} onChange={(e) => toggleOne(s.id, e.target.checked)} />
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>{formatDate(s.fecha)}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>{s.hora || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                    <td><span className={unitBadge(s.unidad)}>{s.unidad || '—'}</span></td>
                    <td style={{ fontSize: 13 }}>{s.chofer || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                    <td><span className="badge badge-yellow">{s.agencia || '—'}</span></td>
                    <td><span className="badge badge-blue">{s.servicio || '—'}</span></td>
                    <td style={{ fontSize: 13, maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.recogerEn || '—'}</td>
                    <td style={{ fontSize: 13, maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.dejarEn || '—'}</td>
                    <td style={{ fontWeight: 600 }}>{s.nombrePax || '—'}</td>
                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)' }}>{s.cantidad || 0}</td>
                    <td className="text-success" style={{ fontFamily: 'var(--font-mono)', fontSize: 14 }}>{formatMoney(Number(s.tarifa) || 0)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(s)} title="Editar"><IconEdit /></button>
                        <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(s.id)} title="Eliminar"><IconTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ServiceModal
        open={serviceModalOpen}
        onClose={() => setServiceModalOpen(false)}
        editing={editingService}
        defaultDate={desde}
      />
      <SummaryModal
        open={summaryOpen}
        onClose={() => setSummaryOpen(false)}
        servicios={servicios}
        selectedIds={selectedIds}
      />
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
