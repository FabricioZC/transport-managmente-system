import { useState, useEffect } from 'react';
import { useStore } from '../../store/index.js';

const IconEdit = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const IconTrash = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);

const CATALOG_DEFS = [
  { key: 'catUnidades',  storageKey: 'catalog_unidades',      label: 'Unidades',            prefix: 'u',  fields: [{ name: 'nombre', label: 'Nombre de la unidad',    placeholder: 'Ej: HIACE' }] },
  { key: 'catChoferes',  storageKey: 'catalog_choferes',      label: 'Choferes',            prefix: 'ch', fields: [{ name: 'nombre', label: 'Nombre',                 placeholder: 'Nombre completo' }, { name: 'telefono', label: 'Teléfono', placeholder: '0000-0000' }] },
  { key: 'catAgencias',  storageKey: 'catalog_agencias',      label: 'Agencias',            prefix: 'a',  fields: [{ name: 'nombre', label: 'Nombre de la agencia',   placeholder: 'Ej: SWISS TRAVEL' }] },
  { key: 'catTipos',     storageKey: 'catalog_tiposServicio', label: 'Tipos de servicio',   prefix: 't',  fields: [{ name: 'nombre', label: 'Tipo de servicio',        placeholder: 'Ej: IN, OUT, TOUR' }] },
  { key: 'catPlacas',    storageKey: 'catalog_placas',        label: 'Placas',              prefix: 'pl', fields: [{ name: 'nombre', label: 'Número de placa',         placeholder: 'Ej: GB 3005' }] },
  { key: 'catRecoger',   storageKey: 'catalog_recoger',       label: 'Lugares de recogida', prefix: 're', fields: [{ name: 'nombre', label: 'Lugar de recogida',       placeholder: 'Ej: SJO Aeropuerto' }] },
  { key: 'catDejar',     storageKey: 'catalog_dejar',         label: 'Lugares de entrega',  prefix: 'de', fields: [{ name: 'nombre', label: 'Lugar de entrega',        placeholder: 'Ej: Tabacón' }] },
  { key: 'catPasajeros', storageKey: 'catalog_pasajeros',     label: 'Pasajeros frecuentes',prefix: 'pa', fields: [{ name: 'nombre', label: 'Nombre / grupo',          placeholder: 'Ej: Smith Family' }] },
];

function useIsMobile(bp = 768) {
  const [v, setV] = useState(() => window.innerWidth < bp);
  useEffect(() => {
    const h = () => setV(window.innerWidth < bp);
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, [bp]);
  return v;
}

export default function CatalogsTab() {
  const saveCatalog  = useStore((s) => s.saveCatalog);
  const catUnidades  = useStore((s) => s.catUnidades);
  const catChoferes  = useStore((s) => s.catChoferes);
  const catAgencias  = useStore((s) => s.catAgencias);
  const catTipos     = useStore((s) => s.catTipos);
  const catPlacas    = useStore((s) => s.catPlacas);
  const catRecoger   = useStore((s) => s.catRecoger);
  const catDejar     = useStore((s) => s.catDejar);
  const catPasajeros = useStore((s) => s.catPasajeros);

  const CATS_DATA = { catUnidades, catChoferes, catAgencias, catTipos, catPlacas, catRecoger, catDejar, catPasajeros };

  const [active, setActive] = useState('catUnidades');
  const isMobile = useIsMobile(768);

  const def  = CATALOG_DEFS.find((d) => d.key === active);
  const list = CATS_DATA[active] || [];

  // Mobile: chip strip on top + full-width content
  if (isMobile) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Horizontal chip strip */}
        <div className="catalog-chips">
          {CATALOG_DEFS.map((d) => {
            const count = (CATS_DATA[d.key] || []).length;
            return (
              <button
                key={d.key}
                className={`catalog-chip${active === d.key ? ' active' : ''}`}
                onClick={() => setActive(d.key)}
              >
                {d.label}
                <span className="chip-count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Content full width */}
        <CatalogSection
          def={def}
          list={list}
          onSave={(newList) => saveCatalog(def.key, def.storageKey, newList)}
        />
      </div>
    );
  }

  // Desktop / Tablet: sidebar + content
  return (
    <div style={{ display: 'flex', gap: 14 }}>
      {/* Sidebar */}
      <div className="card" style={{ width: 210, flexShrink: 0, padding: '10px 8px', height: 'fit-content' }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.08em', padding: '4px 8px 10px' }}>
          Catálogos
        </div>
        {CATALOG_DEFS.map((d) => {
          const isActive = active === d.key;
          const count = (CATS_DATA[d.key] || []).length;
          return (
            <button
              key={d.key}
              onClick={() => setActive(d.key)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                width: '100%', padding: '8px 10px', borderRadius: 6, border: 'none',
                background: isActive ? 'var(--primary-light)' : 'transparent',
                color: isActive ? 'var(--primary-dark)' : 'var(--text-secondary)',
                fontWeight: isActive ? 700 : 500, fontSize: 13, cursor: 'pointer',
                fontFamily: 'var(--font-ui)', transition: 'all .12s', marginBottom: 1,
                textAlign: 'left',
              }}
            >
              <span>{d.label}</span>
              <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', opacity: .55 }}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <CatalogSection
          def={def}
          list={list}
          onSave={(newList) => saveCatalog(def.key, def.storageKey, newList)}
        />
      </div>
    </div>
  );
}

function CatalogSection({ def, list, onSave }) {
  const [editingId, setEditingId] = useState(null);
  const [formData,  setFormData]  = useState({});

  const startEdit  = (item) => { setEditingId(item.id); setFormData({ ...item }); };
  const cancelEdit = () => { setEditingId(null); setFormData({}); };

  const handleSave = (e) => {
    e.preventDefault();
    if (editingId === '__new__') {
      onSave([...list, { id: def.prefix + Date.now(), ...formData }]);
    } else {
      onSave(list.map((x) => x.id === editingId ? { ...x, ...formData } : x));
    }
    setEditingId(null);
    setFormData({});
  };

  const handleDelete = (id) => {
    if (!confirm('¿Eliminar este elemento?')) return;
    onSave(list.filter((x) => x.id !== id));
  };

  const openNew = () => {
    const empty = {};
    def.fields.forEach((f) => { empty[f.name] = ''; });
    setEditingId('__new__');
    setFormData(empty);
  };

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div className="card-header">
        <div>
          <div className="section-title">{def.label}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{list.length} elemento(s)</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openNew} disabled={editingId !== null}>
          + Agregar
        </button>
      </div>

      {/* Inline form */}
      {editingId !== null && (
        <div style={{ padding: '12px 14px', background: '#f0f9ff', borderBottom: '1px solid #bae6fd' }}>
          <form onSubmit={handleSave}>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              {def.fields.map((f) => (
                <div key={f.name} className="form-group" style={{ flex: 1, minWidth: 140 }}>
                  <label className="form-label">{f.label}</label>
                  <input
                    className="form-control"
                    value={formData[f.name] || ''}
                    onChange={(e) => setFormData((p) => ({ ...p, [f.name]: e.target.value }))}
                    placeholder={f.placeholder}
                    required={f.name === 'nombre'}
                    autoFocus={f.name === 'nombre'}
                  />
                </div>
              ))}
              <div style={{ display: 'flex', gap: 8, paddingBottom: 1, flexShrink: 0 }}>
                <button type="submit" className="btn btn-primary btn-sm">Guardar</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={cancelEdit}>Cancelar</button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              {def.fields.map((f) => <th key={f.name}>{f.label}</th>)}
              <th style={{ width: 90 }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr>
                <td colSpan={def.fields.length + 1} className="empty-state">
                  No hay elementos. Haz clic en "+ Agregar" para comenzar.
                </td>
              </tr>
            ) : (
              list.map((item) => (
                <tr key={item.id}>
                  {def.fields.map((f) => <td key={f.name}>{item[f.name] || '—'}</td>)}
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => startEdit(item)} disabled={editingId !== null} title="Editar"><IconEdit /></button>
                      <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(item.id)} disabled={editingId !== null} title="Eliminar"><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
