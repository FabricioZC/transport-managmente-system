const moneyFmt = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatMoney = (n) => `$${moneyFmt.format(Number(n) || 0)}`;

export const formatDate = (iso) => {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts;
  return `${d}/${m}/${y}`;
};

export const todayLocal = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const firstOfMonth = (year) => {
  const d = new Date();
  return new Date(year, d.getMonth(), 1).toISOString().split('T')[0];
};

export const lastOfMonth = (year) => {
  const d = new Date();
  return new Date(year, d.getMonth() + 1, 0).toISOString().split('T')[0];
};
