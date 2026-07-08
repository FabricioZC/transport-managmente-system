import { useState, useRef } from 'react';
import Modal from '../shared/Modal.jsx';
import { formatDate, todayLocal } from '../../utils/format.js';

export default function SummaryModal({ open, onClose, servicios, selectedIds }) {
  const [tipo, setTipo]           = useState('cliente');
  const [generating, setGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const canvasRef = useRef(null);

  const selected = servicios.filter((s) => selectedIds.has(s.id));

  const generate = async () => {
    if (selected.length === 0) return;
    setGenerating(true);
    setPreviewUrl(null);

    const wrapper  = canvasRef.current;
    if (!wrapper) return;

    const isChofer = tipo === 'chofer';
    const headers  = isChofer
      ? ['Fecha', 'Hora', 'Chofer', 'Teléfono', 'Agencia', 'Servicio', 'Recoge', 'Deja', 'Pasajero', 'PAX', 'Notas chofer']
      : ['Fecha', 'Hora', 'Unidad', 'Placa', 'Chofer', 'Teléfono', 'Agencia', 'Servicio', 'Recoge', 'Deja', 'Pasajero', 'PAX'];

    const getCells = (s) => isChofer
      ? [formatDate(s.fecha), s.hora || '—', s.chofer || '', s.telefono || '', s.agencia || '', s.servicio || '', s.recogerEn || '', s.dejarEn || '', s.nombrePax || '', String(s.cantidad || 0), s.notasChofer || '']
      : [formatDate(s.fecha), s.hora || '—', s.unidad || '', s.placa || '', s.chofer || '', s.telefono || '', s.agencia || '', s.servicio || '', s.recogerEn || '', s.dejarEn || '', s.nombrePax || '', String(s.cantidad || 0)];

    wrapper.innerHTML = `
      <div style="padding:24px;background:#fff;font-family:system-ui,sans-serif;min-width:900px">
        <div style="display:flex;align-items:baseline;gap:10px;margin-bottom:20px;border-bottom:2px solid #0b1322;padding-bottom:12px">
          <span style="font-size:20px;font-weight:800;color:#0b1322;letter-spacing:-.3px">TransZumo</span>
          <span style="font-size:12px;color:#64748b">Resumen para ${isChofer ? 'Chofer' : 'Cliente'} · ${new Date().toLocaleDateString('es-CR')}</span>
        </div>
        <table style="border-collapse:collapse;width:100%;font-size:12px">
          <thead>
            <tr>${headers.map((h) => `<th style="background:#0b1322;color:#94a3b8;text-align:left;padding:8px 10px;font-size:10px;text-transform:uppercase;letter-spacing:.05em;border:1px solid #1e2d45">${h}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${selected.map((s, i) => `<tr style="background:${i % 2 === 0 ? '#fff' : '#f8fafc'}">${getCells(s).map((c) => `<td style="padding:7px 10px;border:1px solid #e2e8f0;vertical-align:top">${c}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
        <div style="margin-top:14px;font-size:10px;color:#94a3b8">${selected.length} servicio(s) · Generado: ${new Date().toLocaleString('es-CR')}</div>
      </div>
    `;

    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas  = await html2canvas(wrapper, { backgroundColor: '#ffffff', scale: 2 });
      const dataURL = canvas.toDataURL('image/png');
      setPreviewUrl(dataURL);

      const link = document.createElement('a');
      link.href = dataURL;
      link.download = `resumen_${tipo}_${todayLocal().replace(/-/g, '')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error(err);
      alert('Error al generar la imagen.');
    }
    setGenerating(false);
  };

  return (
    <Modal open={open} onClose={onClose} title="Generar resumen" maxWidth={520}>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 18 }}>
        Se genera una imagen PNG con los <strong>{selected.length}</strong> servicio(s) seleccionado(s).
      </p>

      <div style={{ marginBottom: 18 }}>
        <div className="form-label" style={{ marginBottom: 8 }}>Destinatario</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[{ v: 'cliente', label: 'Cliente' }, { v: 'chofer', label: 'Chofer' }].map(({ v, label }) => (
            <label key={v} style={{
              display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
              padding: '7px 14px', borderRadius: 'var(--radius)', fontSize: 13, fontWeight: 600,
              border: `1.5px solid ${tipo === v ? 'var(--primary)' : 'var(--border)'}`,
              background: tipo === v ? 'var(--primary-light)' : 'var(--surface)',
              color: tipo === v ? 'var(--primary-dark)' : 'var(--text-secondary)',
              transition: 'all .12s',
            }}>
              <input type="radio" name="resumen-tipo" value={v} checked={tipo === v} onChange={() => setTipo(v)} />
              {label}
            </label>
          ))}
        </div>
      </div>

      {selected.length === 0 && (
        <div className="alert alert-error" style={{ marginBottom: 14 }}>
          Selecciona al menos un servicio antes de generar el resumen.
        </div>
      )}

      <button className="btn btn-primary" onClick={generate} disabled={generating || selected.length === 0}>
        {generating ? 'Generando...' : 'Generar imagen PNG'}
      </button>

      {previewUrl && (
        <div style={{ marginTop: 18 }}>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
            La imagen se descargó en tu computadora. Adjúntala manualmente en WhatsApp o correo.
          </p>
          <img src={previewUrl} alt="Resumen" style={{ maxWidth: '100%', border: '1px solid var(--border)', borderRadius: 'var(--radius)', display: 'block', marginBottom: 10 }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => window.open('https://web.whatsapp.com', '_blank')}>WhatsApp Web</button>
            <button className="btn btn-secondary btn-sm" onClick={() => window.open('https://mail.google.com/mail/u/0/?view=cm&fs=1&tf=1', '_blank')}>Gmail</button>
          </div>
        </div>
      )}

      <div ref={canvasRef} style={{ position: 'absolute', left: -9999, top: -9999, width: 1000 }} />
    </Modal>
  );
}
