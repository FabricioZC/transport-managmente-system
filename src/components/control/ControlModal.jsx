import { useState, useEffect } from 'react';
import Modal from '../shared/Modal.jsx';
import { useStore } from '../../store/index.js';

const EMPTY = { fecha: '', agencia: '', servicio: '', pickUp: '', dropOff: '', nombre: '', pax: 0, factura: 'SF', status: 'PENDIENTE', subtotal: '', iva: '', total: '' };
const STATUSES = ['PENDIENTE', 'PAGADO', 'POR FACTURAR', 'ANULADA'];

export default function ControlModal({ open, onClose, editing }) {
  const updateControl = useStore((s) => s.updateControl);
  const [form, setForm]       = useState(EMPTY);
  const [autoCalc, setAutoCalc] = useState(true);

  useEffect(() => {
    if (open && editing) {
      const sub = Number(editing.subtotal) || 0;
      const iva = Number(editing.iva) || 0;
      const tot = Number(editing.total) || 0;
      const ivaTeo = +(sub * 0.13).toFixed(2);
      const auto = iva > 0 && Math.abs(iva - ivaTeo) < 0.01 && Math.abs(tot - (sub + iva)) < 0.01;
      setAutoCalc(auto);
      setForm({ ...EMPTY, ...editing, subtotal: sub.toFixed(2), iva: iva.toFixed(2), total: tot.toFixed(2) });
    }
  }, [open, editing]);

  const set = (field, val) => {
    setForm((p) => {
      const next = { ...p, [field]: val };
      if (autoCalc && (field === 'subtotal' || field === 'iva')) {
        const sub = parseFloat(next.subtotal) || 0;
        const iva = +(sub * 0.13).toFixed(2);
        next.iva   = iva.toFixed(2);
        next.total = (sub + iva).toFixed(2);
      }
      return next;
    });
  };

  const handleAutoCalcChange = (checked) => {
    setAutoCalc(checked);
    if (checked) {
      const sub = parseFloat(form.subtotal) || 0;
      const iva = +(sub * 0.13).toFixed(2);
      setForm((p) => ({ ...p, iva: iva.toFixed(2), total: (sub + iva).toFixed(2) }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateControl({ ...editing, ...form, pax: Number(form.pax) || 0, subtotal: parseFloat(form.subtotal) || 0, iva: parseFloat(form.iva) || 0, total: parseFloat(form.total) || 0 });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Editar registro"
      maxWidth={700}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" form="form-control-modal" className="btn btn-primary">Guardar</button>
        </>
      }
    >
      <form id="form-control-modal" onSubmit={handleSubmit}>
        <div className="form-grid fg-2">
          <div className="form-group">
            <label className="form-label">Fecha</label>
            <input className="form-control" type="date" value={form.fecha} onChange={(e) => set('fecha', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Agencia</label>
            <input className="form-control" value={form.agencia} onChange={(e) => set('agencia', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Servicio</label>
            <input className="form-control" value={form.servicio} onChange={(e) => set('servicio', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Pasajero</label>
            <input className="form-control" value={form.nombre} onChange={(e) => set('nombre', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Pick-up</label>
            <input className="form-control" value={form.pickUp} onChange={(e) => set('pickUp', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Drop-off</label>
            <input className="form-control" value={form.dropOff} onChange={(e) => set('dropOff', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">PAX</label>
            <input className="form-control" type="number" min="0" value={form.pax} onChange={(e) => set('pax', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Factura</label>
            <input className="form-control" value={form.factura} onChange={(e) => set('factura', e.target.value)} placeholder="SF o número" />
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-control" value={form.status} onChange={(e) => set('status', e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div style={{ gridColumn: '1 / -1', height: 1, background: 'var(--border)', margin: '4px 0' }} />

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={autoCalc} onChange={(e) => handleAutoCalcChange(e.target.checked)} />
              Calcular IVA (13%) y total automáticamente
            </label>
          </div>

          <div className="form-group">
            <label className="form-label">Subtotal ($)</label>
            <input className="form-control font-mono" type="number" step="0.01" min="0" value={form.subtotal} onChange={(e) => set('subtotal', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">IVA ($)</label>
            <input className="form-control font-mono" type="number" step="0.01" min="0" value={form.iva} onChange={(e) => set('iva', e.target.value)} disabled={autoCalc} required />
          </div>
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Total ($)</label>
            <input className="form-control font-mono" type="number" step="0.01" min="0" value={form.total} onChange={(e) => set('total', e.target.value)} disabled={autoCalc} required style={{ fontWeight: 700, fontSize: 15 }} />
          </div>
        </div>
      </form>
    </Modal>
  );
}
