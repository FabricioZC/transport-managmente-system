function csvEscape(v) {
  const s = String(v ?? '');
  const needs = /[",\n\r]/.test(s);
  const escaped = s.replace(/"/g, '""');
  return needs ? `"${escaped}"` : escaped;
}

function downloadTextFile(filename, text) {
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportServiciosCSV(rows, today) {
  const headers = [
    'Fecha', 'Hora', 'Unidad', 'Placa', 'Chofer', 'Teléfono', 'Agencia', 'Servicio',
    'Recoger en', 'Dejar en', 'Pasajero', 'PAX', 'Tarifa', 'Localizador', 'Notas chofer', 'Notas generales',
  ];
  const lines = ['\uFEFF' + headers.join(',')];
  rows.forEach((s) => {
    lines.push([
      s.fecha || '', s.hora || '', s.unidad || '', s.placa || '',
      s.chofer || '', s.telefono || '', s.agencia || '', s.servicio || '',
      s.recogerEn || '', s.dejarEn || '', s.nombrePax || '',
      Number(s.cantidad) || 0, Number(s.tarifa) || 0,
      s.localizador || '', s.notasChofer || '', s.notasGenerales || '',
    ].map(csvEscape).join(','));
  });
  downloadTextFile(`programacion_${today.replace(/-/g, '')}.csv`, lines.join('\n'));
}
