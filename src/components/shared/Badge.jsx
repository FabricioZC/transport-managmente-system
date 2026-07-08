export function unitBadge(unidad) {
  const u = (unidad || '').toUpperCase();
  if (u === 'HIACE') return 'badge badge-blue';
  if (u === 'COASTER') return 'badge badge-yellow';
  if (u === 'YUTONG') return 'badge badge-purple';
  return 'badge badge-gray';
}

export function statusBadge(status) {
  const s = (status || '').toUpperCase();
  if (s.includes('PAGAD')) return 'badge badge-green';
  if (s === 'ANULADA') return 'badge badge-red';
  if (s === 'POR FACTURAR') return 'badge badge-cyan';
  return 'badge badge-yellow';
}

export function serviceBadge(tipo) {
  const t = (tipo || '').toUpperCase();
  if (t === 'IN' || t === 'OUT') return 'badge badge-blue';
  if (t === 'TOUR') return 'badge badge-green';
  if (t === 'SHUTTLE') return 'badge badge-purple';
  if (t === 'PRIVATE') return 'badge badge-orange';
  return 'badge badge-gray';
}

export default function Badge({ className, children }) {
  return <span className={className}>{children}</span>;
}
