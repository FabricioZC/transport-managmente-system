import { useState, useRef, useEffect } from 'react';

export default function Autocomplete({ id, value, onChange, options = [], placeholder = '' }) {
  const [open, setOpen] = useState(false);
  const [filtered, setFiltered] = useState([]);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleInput = (e) => {
    const val = e.target.value;
    onChange(val);
    const q = val.trim().toLowerCase();
    if (!q) { setOpen(false); return; }
    setFiltered(options.filter((o) => o.toLowerCase().includes(q)).slice(0, 12));
    setOpen(true);
  };

  const handleFocus = () => {
    const q = value.trim().toLowerCase();
    if (!q) return;
    setFiltered(options.filter((o) => o.toLowerCase().includes(q)).slice(0, 12));
    setOpen(filtered.length > 0);
  };

  const select = (opt) => { onChange(opt); setOpen(false); };

  return (
    <div className="autocomplete-wrapper" ref={wrapperRef}>
      <input
        id={id}
        className="form-control"
        value={value}
        onChange={handleInput}
        onFocus={handleFocus}
        onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
        placeholder={placeholder}
        autoComplete="off"
      />
      {open && filtered.length > 0 && (
        <div className="autocomplete-list">
          {filtered.map((opt) => (
            <div key={opt} className="autocomplete-item" onMouseDown={() => select(opt)}>{opt}</div>
          ))}
        </div>
      )}
    </div>
  );
}
