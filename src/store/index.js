import { create } from 'zustand';

// ── localStorage helpers ───────────────────────────────────────
const ls = {
  get: (key, fallback = null) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  set: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
};

const uid = () => crypto.randomUUID();

const isUUID = (id) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id));

// ── Demo seed data ─────────────────────────────────────────────
const DEMO_USERS = [
  { id: '00000000-0000-0000-0000-000000000001', name: 'Administrador', username: 'admin', password: 'admin123', role: 'admin',    active: true },
  { id: '00000000-0000-0000-0000-000000000002', name: 'Operador Demo', username: 'demo',  password: 'demo123',  role: 'operator', active: true },
];

const DEMO_CATALOGS = {
  catUnidades:  [
    { id: '10000000-0000-0000-0000-000000000001', nombre: 'COASTER',  activo: true },
    { id: '10000000-0000-0000-0000-000000000002', nombre: 'HIACE',    activo: true },
    { id: '10000000-0000-0000-0000-000000000003', nombre: 'SPRINTER', activo: true },
    { id: '10000000-0000-0000-0000-000000000004', nombre: 'YUTONG',   activo: true },
  ],
  catChoferes:  [
    { id: '20000000-0000-0000-0000-000000000001', nombre: 'Carlos López', telefono: '8888-0001', activo: true },
    { id: '20000000-0000-0000-0000-000000000002', nombre: 'Juan Pérez',   telefono: '8888-0002', activo: true },
  ],
  catAgencias:  [
    { id: '30000000-0000-0000-0000-000000000001', nombre: 'Agencia Demo 1', activo: true },
    { id: '30000000-0000-0000-0000-000000000002', nombre: 'Agencia Demo 2', activo: true },
  ],
  catTipos:     [
    { id: '40000000-0000-0000-0000-000000000001', nombre: 'IN',     activo: true },
    { id: '40000000-0000-0000-0000-000000000002', nombre: 'OUT',    activo: true },
    { id: '40000000-0000-0000-0000-000000000003', nombre: 'TRF RT', activo: true },
    { id: '40000000-0000-0000-0000-000000000004', nombre: 'TOUR',   activo: true },
  ],
  catPlacas:    [
    { id: '50000000-0000-0000-0000-000000000001', nombre: 'ABC-123', activo: true },
    { id: '50000000-0000-0000-0000-000000000002', nombre: 'DEF-456', activo: true },
  ],
  catRecoger:   [
    { id: '60000000-0000-0000-0000-000000000001', nombre: 'Aeropuerto SJO', activo: true },
    { id: '60000000-0000-0000-0000-000000000002', nombre: 'Hotel Marriott',  activo: true },
  ],
  catDejar:     [
    { id: '70000000-0000-0000-0000-000000000001', nombre: 'Aeropuerto SJO', activo: true },
    { id: '70000000-0000-0000-0000-000000000002', nombre: 'Hotel Marriott',  activo: true },
  ],
  catPasajeros: [
    { id: '80000000-0000-0000-0000-000000000001', nombre: 'Grupo Familiar Demo', activo: true },
  ],
};

const ensureSeed = (key, value) => {
  if (localStorage.getItem(key) === null) ls.set(key, value);
};

const initStorage = () => {
  ensureSeed('tms_users', DEMO_USERS);
  ensureSeed('tms_servicios', []);
  ensureSeed('tms_control', []);
  Object.entries(DEMO_CATALOGS).forEach(([key, val]) => ensureSeed(`tms_${key}`, val));
};

const sortByFecha = (arr) =>
  [...arr].sort((a, b) => {
    if (b.fecha !== a.fecha) return b.fecha.localeCompare(a.fecha);
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  });

// ── Store ──────────────────────────────────────────────────────
export const useStore = create((set, get) => ({

  // ── Auth ────────────────────────────────────────────────────
  user:        null,
  authLoading: true,

  initAuth: () => {
    initStorage();
    const session = ls.get('tms_session');
    if (session) {
      set({ user: session });
      get()._loadAll();
    }
    set({ authLoading: false });
  },

  login: (username, password) => {
    const users = ls.get('tms_users', []);
    const match = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
          && u.password === password
          && u.active
    );
    if (!match) return false;
    const user = { id: match.id, username: match.username, name: match.name, role: match.role };
    ls.set('tms_session', user);
    set({ user });
    get()._loadAll();
    return true;
  },

  logout: () => {
    localStorage.removeItem('tms_session');
    set({
      user: null,
      servicios: [], control: [], users: [],
      catUnidades: [], catChoferes: [], catAgencias: [], catTipos: [],
      catPlacas: [], catRecoger: [], catDejar: [], catPasajeros: [],
    });
  },

  _loadAll: () => {
    const { user } = get();
    get().loadCatalogs();
    get().loadServicios();
    get().loadControl(new Date().getFullYear());
    if (user?.role === 'admin') get().loadUsers();
  },

  // ── Servicios ────────────────────────────────────────────────
  servicios: [],

  loadServicios: () => {
    set({ servicios: sortByFecha(ls.get('tms_servicios', [])) });
  },

  addServicio: (s) => {
    const { user } = get();
    const all = ls.get('tms_servicios', []);
    const item = {
      id:             uid(),
      fecha:          s.fecha          || '',
      hora:           s.hora           || '',
      unidad:         s.unidad         || '',
      placa:          s.placa          || '',
      chofer:         s.chofer         || '',
      telefono:       s.telefono       || '',
      agencia:        s.agencia        || '',
      servicio:       s.servicio       || '',
      recogerEn:      s.recogerEn      || '',
      dejarEn:        s.dejarEn        || '',
      nombrePax:      s.nombrePax      || '',
      cantidad:       Number(s.cantidad) || 0,
      tarifa:         Number(s.tarifa)   || 0,
      localizador:    s.localizador    || '',
      notasChofer:    s.notasChofer    || '',
      notasGenerales: s.notasGenerales || '',
      createdBy:      user?.id,
      createdAt:      new Date().toISOString(),
    };
    ls.set('tms_servicios', [item, ...all]);
    get().loadServicios();
  },

  updateServicio: (s) => {
    const all = ls.get('tms_servicios', []);
    const updated = all.map((x) => x.id !== s.id ? x : {
      ...x,
      fecha:          s.fecha          || x.fecha,
      hora:           s.hora           ?? x.hora,
      unidad:         s.unidad         ?? x.unidad,
      placa:          s.placa          ?? x.placa,
      chofer:         s.chofer         ?? x.chofer,
      telefono:       s.telefono       ?? x.telefono,
      agencia:        s.agencia        ?? x.agencia,
      servicio:       s.servicio       ?? x.servicio,
      recogerEn:      s.recogerEn      ?? x.recogerEn,
      dejarEn:        s.dejarEn        ?? x.dejarEn,
      nombrePax:      s.nombrePax      ?? x.nombrePax,
      cantidad:       Number(s.cantidad) || 0,
      tarifa:         Number(s.tarifa)   || 0,
      localizador:    s.localizador    ?? x.localizador,
      notasChofer:    s.notasChofer    ?? x.notasChofer,
      notasGenerales: s.notasGenerales ?? x.notasGenerales,
      updatedAt:      new Date().toISOString(),
    });
    ls.set('tms_servicios', updated);
    get().loadServicios();
  },

  deleteServicio: (id) => {
    ls.set('tms_servicios', ls.get('tms_servicios', []).filter((x) => x.id !== id));
    set({ servicios: get().servicios.filter((x) => x.id !== id) });
  },

  // ── Control ──────────────────────────────────────────────────
  controlYear: new Date().getFullYear(),
  control:     [],

  loadControl: (year) => {
    const all = ls.get('tms_control', []);
    const filtered = sortByFecha(
      all.filter((x) => new Date(x.fecha + 'T00:00:00').getFullYear() === Number(year))
    );
    set({ controlYear: year, control: filtered });
  },

  setControlYear: (year) => get().loadControl(year),

  updateControl: (entry) => {
    const all = ls.get('tms_control', []);
    const updated = all.map((x) => x.id !== entry.id ? x : {
      ...x,
      fecha:       entry.fecha,
      agencia:     entry.agencia  || '',
      servicio:    entry.servicio || '',
      nombre:      entry.nombre   || '',
      pickUp:      entry.pickUp   || '',
      dropOff:     entry.dropOff  || '',
      pax:         Number(entry.pax)      || 0,
      localizador: entry.localizador      || '',
      subtotal:    Number(entry.subtotal) || 0,
      iva:         Number(entry.iva)      || 0,
      total:       Number(entry.total)    || 0,
      factura:     entry.factura  || 'SF',
      status:      entry.status   || 'PENDIENTE',
      updatedAt:   new Date().toISOString(),
    });
    ls.set('tms_control', updated);
    get().loadControl(get().controlYear);
  },

  deleteControl: (id) => {
    ls.set('tms_control', ls.get('tms_control', []).filter((x) => x.id !== id));
    set({ control: get().control.filter((x) => x.id !== id) });
  },

  sendToControl: (ids) => {
    const { servicios, user, controlYear } = get();
    const items = servicios.filter((s) => ids.includes(s.id));
    if (items.length === 0) return 0;

    const all = ls.get('tms_control', []);
    const newEntries = items.map((s) => {
      const sub = Number(s.tarifa) || 0;
      return {
        id:          uid(),
        fecha:       s.fecha,
        agencia:     s.agencia     || '',
        servicio:    s.servicio    || '',
        pickUp:      s.recogerEn   || '',
        dropOff:     s.dejarEn     || '',
        nombre:      s.nombrePax   || '',
        pax:         s.cantidad    || 0,
        localizador: s.localizador || '',
        subtotal:    sub,
        iva:         0,
        total:       sub,
        factura:     'SF',
        status:      'PENDIENTE',
        createdBy:   user?.id,
        createdAt:   new Date().toISOString(),
      };
    });

    ls.set('tms_control', [...all, ...newEntries]);
    get().loadControl(controlYear);
    return items.length;
  },

  // ── Catálogos ────────────────────────────────────────────────
  catUnidades:  [],
  catChoferes:  [],
  catAgencias:  [],
  catTipos:     [],
  catPlacas:    [],
  catRecoger:   [],
  catDejar:     [],
  catPasajeros: [],

  loadCatalogs: () => {
    const keys = ['catUnidades', 'catChoferes', 'catAgencias', 'catTipos',
                  'catPlacas', 'catRecoger', 'catDejar', 'catPasajeros'];
    const update = {};
    keys.forEach((key) => {
      update[key] = ls.get(`tms_${key}`, [])
        .filter((x) => x.activo !== false)
        .sort((a, b) => a.nombre.localeCompare(b.nombre));
    });
    set(update);
  },

  saveCatalog: (stateKey, _tableName, newList) => {
    const lsKey  = `tms_${stateKey}`;
    const oldList = ls.get(lsKey, []);
    const newMap  = new Map(newList.map((x) => [x.id, x]));

    // Deleted: in old but not in new (by id)
    const deletedIds = new Set(
      oldList.filter((x) => !newMap.has(x.id)).map((x) => x.id)
    );

    // Assign real UUIDs to items with temp ids
    const resolved = newList.map((x) =>
      isUUID(x.id) ? x : { ...x, id: uid(), activo: true }
    );

    // Merge: keep old items not deleted, upsert resolved
    const merged = new Map(
      oldList.filter((x) => !deletedIds.has(x.id)).map((x) => [x.id, x])
    );
    resolved.forEach((x) => merged.set(x.id, { ...merged.get(x.id), ...x }));

    const final = Array.from(merged.values());
    ls.set(lsKey, final);

    set({
      [stateKey]: final
        .filter((x) => x.activo !== false)
        .sort((a, b) => a.nombre.localeCompare(b.nombre)),
    });
  },

  // ── Usuarios (solo admin) ────────────────────────────────────
  users: [],

  loadUsers: () => {
    const data = ls.get('tms_users', [])
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(({ password: _pw, ...u }) => u);
    set({ users: data });
  },

  addUser: (u) => {
    const all = ls.get('tms_users', []);
    if (all.some((x) => x.username.toLowerCase() === u.username.toLowerCase())) return false;
    const newUser = {
      id:       uid(),
      name:     u.name,
      username: u.username.toLowerCase(),
      password: u.password || 'demo123',
      role:     u.role || 'operator',
      active:   u.active !== false,
    };
    ls.set('tms_users', [...all, newUser]);
    get().loadUsers();
    return true;
  },

  updateUser: (u) => {
    const all = ls.get('tms_users', []);
    const updated = all.map((x) => x.id !== u.id ? x : {
      ...x,
      name:     u.name,
      username: u.username.toLowerCase(),
      role:     u.role,
      active:   u.active,
      ...(u.password ? { password: u.password } : {}),
    });
    ls.set('tms_users', updated);
    get().loadUsers();
  },

  deleteUser: (id) => {
    ls.set('tms_users', ls.get('tms_users', []).filter((x) => x.id !== id));
    set({ users: get().users.filter((x) => x.id !== id) });
  },
}));
