import { useState, useEffect } from 'react';
import Modal from '../shared/Modal.jsx';
import Autocomplete from '../shared/Autocomplete.jsx';
import { useStore } from '../../store/index.js';
import { todayLocal } from '../../utils/format.js';

const EMPTY = {
  fecha: '', hora: '', unidad: '', placa: '', chofer: '', telefono: '',
  agencia: '', servicio: '', recogerEn: '', dejarEn: '', nombrePax: '',
  cantidad: 0, tarifa: '', localizador: '', notasChofer: '', notasGenerales: '',
};

export default function ServiceModal({ open, onClose, editing, defaultDate }) {
  const addServicio    = useStore((s) => s.addServicio);
  const updateServicio = useStore((s) => s.updateServicio);

  // Selectores individuales — necesario en Zustand v5 para evitar re-render infinito
  const catUnidades  = useStore((s) => s.catUnidades);
  const catAgencias  = useStore((s) => s.catAgencias);
  const catTipos     = useStore((s) => s.catTipos);
  const catChoferes  = useStore((s) => s.catChoferes);
  const catPlacas    = useStore((s) => s.catPlacas);
  const catRecoger   = useStore((s) => s.catRecoger);
  const catDejar     = useStore((s) => s.catDejar);
  const catPasajeros = useStore((s) => s.catPasajeros);

  const isEditing = !!editing;
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    if (open) {
      if (editing) {
        setForm({ ...EMPTY, ...editing });
      } else {
        setForm({ ...EMPTY, fecha: defaultDate || todayLocal() });
      }
    }
  }, [open, editing, defaultDate]);

  const set = (field, val) => setForm((p) => ({ ...p, [field]: val }));

  const handleChoferChange = (nombre) => {
    set('chofer', nombre);
    const found = catChoferes.find((c) => c.nombre === nombre);
    if (found?.telefono) set('telefono', found.telefono);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const item = {
      ...form,
      id: editing?.id || String(Date.now()),
      cantidad: form.cantidad === '' ? 0 : (parseInt(form.cantidad, 10) || 0),
      tarifa: form.tarifa === '' ? 0 : (parseFloat(form.tarifa) || 0),
    };
    if (isEditing) updateServicio(item);
    else addServicio(item);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar Servicio' : 'Nuevo Servicio'}
      maxWidth={860}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" form="form-servicio" className="btn btn-primary">
            {isEditing ? '💾 Guardar cambios' : '➕ Crear servicio'}
          </button>
        </>
      }
    >
      <form id="form-servicio" onSubmit={handleSubmit}>
        <div className="form-grid fg-4">
          <div className="form-group">
            <label className="form-label" htmlFor="s-fecha">Fecha *</label>
            <input id="s-fecha" className="form-control" type="date" value={form.fecha} onChange={(e) => set('fecha', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="s-hora">Hora</label>
            <input id="s-hora" className="form-control" type="time" value={form.hora} onChange={(e) => set('hora', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="s-unidad">Unidad</label>
            <select id="s-unidad" className="form-control" value={form.unidad} onChange={(e) => set('unidad', e.target.value)}>
              <option value=""></option>
              {catUnidades.map((u) => <option key={u.id} value={u.nombre}>{u.nombre}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="s-agencia">Agencia</label>
            <Autocomplete id="s-agencia" value={form.agencia} onChange={(v) => set('agencia', v)} options={catAgencias.map((a) => a.nombre)} placeholder="Agencia..." />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="s-servicio">Tipo de servicio</label>
            <Autocomplete id="s-servicio" value={form.servicio} onChange={(v) => set('servicio', v)} options={catTipos.map((t) => t.nombre)} placeholder="IN, OUT, TOUR..." />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="s-nombre">Pasajero</label>
            <Autocomplete id="s-nombre" value={form.nombrePax} onChange={(v) => set('nombrePax', v)} options={catPasajeros.map((p) => p.nombre)} placeholder="Nombre del pax..." />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="s-cantidad">PAX</label>
            <input id="s-cantidad" className="form-control" type="number" min="0" value={form.cantidad} onChange={(e) => set('cantidad', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="s-tarifa">Tarifa ($)</label>
            <input id="s-tarifa" className="form-control" type="number" step="0.01" min="0" value={form.tarifa} onChange={(e) => set('tarifa', e.target.value)} placeholder="0.00" />
          </div>

          <div className="form-group col-span-2">
            <label className="form-label" htmlFor="s-recoger">Recoger en</label>
            <Autocomplete id="s-recoger" value={form.recogerEn} onChange={(v) => set('recogerEn', v)} options={catRecoger.map((r) => r.nombre)} placeholder="Lugar de recogida..." />
          </div>
          <div className="form-group col-span-2">
            <label className="form-label" htmlFor="s-dejar">Dejar en</label>
            <Autocomplete id="s-dejar" value={form.dejarEn} onChange={(v) => set('dejarEn', v)} options={catDejar.map((d) => d.nombre)} placeholder="Lugar de entrega..." />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="s-placa">Placa</label>
            <Autocomplete id="s-placa" value={form.placa} onChange={(v) => set('placa', v)} options={catPlacas.map((p) => p.nombre)} placeholder="Placa..." />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="s-chofer">Chofer</label>
            <select id="s-chofer" className="form-control" value={form.chofer} onChange={(e) => handleChoferChange(e.target.value)}>
              <option value=""></option>
              {catChoferes.map((c) => <option key={c.id} value={c.nombre}>{c.nombre}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="s-telefono">Teléfono chofer</label>
            <input id="s-telefono" className="form-control" value={form.telefono} onChange={(e) => set('telefono', e.target.value)} placeholder="0000-0000" />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="s-localizador">Localizador / Voucher</label>
            <input id="s-localizador" className="form-control" value={form.localizador} onChange={(e) => set('localizador', e.target.value)} placeholder="Código..." />
          </div>

          <div className="form-group col-span-full">
            <label className="form-label" htmlFor="s-notasChofer">Notas para el chofer</label>
            <textarea id="s-notasChofer" className="form-control" rows={2} value={form.notasChofer} onChange={(e) => set('notasChofer', e.target.value)} placeholder="Indicaciones, esperas, contactos..." />
          </div>
          <div className="form-group col-span-full">
            <label className="form-label" htmlFor="s-notasGenerales">Notas generales</label>
            <textarea id="s-notasGenerales" className="form-control" rows={2} value={form.notasGenerales} onChange={(e) => set('notasGenerales', e.target.value)} placeholder="Notas internas, comentarios para la oficina..." />
          </div>
        </div>
      </form>
    </Modal>
  );
}
