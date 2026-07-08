-- ============================================================
-- TransZumo - Schema Migration
-- Supabase / PostgreSQL
-- ============================================================

-- ============================================================
-- SECTION 1: EXTENSIONS
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";


-- ============================================================
-- SECTION 2: CUSTOM TYPES (ENUMS)
-- ============================================================

CREATE TYPE app_role AS ENUM ('admin', 'operator');

CREATE TYPE control_status AS ENUM (
  'PENDIENTE',
  'PAGADO',
  'POR FACTURAR',
  'ANULADA'
);


-- ============================================================
-- SECTION 3: UTILITY FUNCTION - updated_at trigger
-- ============================================================

CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


-- ============================================================
-- SECTION 4: PROFILES
-- Linked to Supabase Auth (auth.users). Holds app-specific
-- data: display name, username, role, active status.
-- Login convention: username@transzumo.local
-- ============================================================

CREATE TABLE IF NOT EXISTS profiles (
  id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT        NOT NULL CHECK (char_length(name) > 0),
  username    CITEXT      NOT NULL UNIQUE CHECK (char_length(username) >= 2),
  role        app_role    NOT NULL DEFAULT 'operator',
  active      BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

CREATE INDEX idx_profiles_role   ON profiles (role);
CREATE INDEX idx_profiles_active ON profiles (active);


-- ============================================================
-- SECTION 5: CATALOG TABLES
-- ============================================================

-- 5.1 Unidades (vehicle types: HIACE, COASTER, YUTONG)
CREATE TABLE IF NOT EXISTS unidades (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre      TEXT        NOT NULL UNIQUE CHECK (char_length(nombre) > 0),
  activo      BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_unidades_activo ON unidades (activo);

-- 5.2 Agencias (travel agencies)
CREATE TABLE IF NOT EXISTS agencias (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre      TEXT        NOT NULL UNIQUE CHECK (char_length(nombre) > 0),
  activo      BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_agencias_activo ON agencias (activo);

-- 5.3 Tipos de servicio (IN, OUT, TRF RT, TOUR, DINE AROUND, SHUTTLE, PRIVATE)
CREATE TABLE IF NOT EXISTS tipos_servicio (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre      TEXT        NOT NULL UNIQUE CHECK (char_length(nombre) > 0),
  activo      BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_tipos_servicio_activo ON tipos_servicio (activo);

-- 5.4 Choferes (drivers — extra field: telefono)
CREATE TABLE IF NOT EXISTS choferes (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre      TEXT        NOT NULL CHECK (char_length(nombre) > 0),
  telefono    TEXT        NOT NULL DEFAULT '',
  activo      BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- No UNIQUE on nombre: two drivers can share a first name
CREATE INDEX idx_choferes_activo ON choferes (activo);
CREATE INDEX idx_choferes_nombre ON choferes (nombre);

-- 5.5 Placas (license plates)
CREATE TABLE IF NOT EXISTS placas (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre      TEXT        NOT NULL UNIQUE CHECK (char_length(nombre) > 0),
  activo      BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_placas_activo ON placas (activo);

-- 5.6 Ubicaciones de recogida (pickup locations)
CREATE TABLE IF NOT EXISTS ubicaciones_recoger (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre      TEXT        NOT NULL UNIQUE CHECK (char_length(nombre) > 0),
  activo      BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_ubicaciones_recoger_activo ON ubicaciones_recoger (activo);

-- 5.7 Ubicaciones de entrega (drop-off locations)
CREATE TABLE IF NOT EXISTS ubicaciones_dejar (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre      TEXT        NOT NULL UNIQUE CHECK (char_length(nombre) > 0),
  activo      BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_ubicaciones_dejar_activo ON ubicaciones_dejar (activo);

-- 5.8 Pasajeros frecuentes (frequent passenger groups)
CREATE TABLE IF NOT EXISTS pasajeros_frecuentes (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre      TEXT        NOT NULL UNIQUE CHECK (char_length(nombre) > 0),
  activo      BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_pasajeros_frecuentes_activo ON pasajeros_frecuentes (activo);


-- ============================================================
-- SECTION 6: SERVICIOS (service bookings — main operational table)
--
-- Dual-column pattern for every catalog FK:
--   *_id   → nullable FK (structured queries, joins)
--   *_texto → always-present free text (Autocomplete accepts
--              values not in the catalog)
-- ============================================================

CREATE TABLE IF NOT EXISTS servicios (
  id                      UUID          PRIMARY KEY DEFAULT gen_random_uuid(),

  fecha                   DATE          NOT NULL,
  hora                    TIME,

  -- Vehicle
  unidad_id               UUID          REFERENCES unidades(id)             ON DELETE SET NULL,
  unidad_texto            TEXT          NOT NULL DEFAULT '',
  placa_id                UUID          REFERENCES placas(id)               ON DELETE SET NULL,
  placa_texto             TEXT          NOT NULL DEFAULT '',

  -- Driver
  chofer_id               UUID          REFERENCES choferes(id)             ON DELETE SET NULL,
  chofer_texto            TEXT          NOT NULL DEFAULT '',
  telefono_chofer         TEXT          NOT NULL DEFAULT '',

  -- Agency & service type
  agencia_id              UUID          REFERENCES agencias(id)             ON DELETE SET NULL,
  agencia_texto           TEXT          NOT NULL DEFAULT '',
  tipo_servicio_id        UUID          REFERENCES tipos_servicio(id)       ON DELETE SET NULL,
  tipo_servicio_texto     TEXT          NOT NULL DEFAULT '',

  -- Route
  recoger_id              UUID          REFERENCES ubicaciones_recoger(id)  ON DELETE SET NULL,
  recoger_texto           TEXT          NOT NULL DEFAULT '',
  dejar_id                UUID          REFERENCES ubicaciones_dejar(id)    ON DELETE SET NULL,
  dejar_texto             TEXT          NOT NULL DEFAULT '',

  -- Passenger
  pasajero_id             UUID          REFERENCES pasajeros_frecuentes(id) ON DELETE SET NULL,
  nombre_pax              TEXT          NOT NULL DEFAULT '',

  -- Billing
  cantidad                INTEGER       NOT NULL DEFAULT 0 CHECK (cantidad >= 0),
  tarifa                  NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (tarifa >= 0),
  localizador             TEXT          NOT NULL DEFAULT '',

  -- Notes
  notas_chofer            TEXT          NOT NULL DEFAULT '',
  notas_generales         TEXT          NOT NULL DEFAULT '',

  -- Audit
  created_by              UUID          REFERENCES profiles(id) ON DELETE SET NULL,
  created_at              TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_servicios_updated_at
  BEFORE UPDATE ON servicios
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

CREATE INDEX idx_servicios_fecha           ON servicios (fecha);
CREATE INDEX idx_servicios_fecha_brin      ON servicios USING BRIN (fecha);
CREATE INDEX idx_servicios_agencia_id      ON servicios (agencia_id);
CREATE INDEX idx_servicios_unidad_texto    ON servicios (unidad_texto);
CREATE INDEX idx_servicios_created_by      ON servicios (created_by);
CREATE INDEX idx_servicios_fecha_unidad    ON servicios (fecha, unidad_texto);


-- ============================================================
-- SECTION 7: CONTROL_ENTRIES (billing / invoicing records)
--
-- Intentionally denormalized: agencia_texto / tipo_servicio_texto
-- are editable snapshots copied at send-to-control time,
-- matching the free-text editing in ControlModal.jsx.
-- ============================================================

CREATE TABLE IF NOT EXISTS control_entries (
  id                      UUID           PRIMARY KEY DEFAULT gen_random_uuid(),

  fecha                   DATE           NOT NULL,
  -- Extracted year for efficient year-based tab switching
  anio                    SMALLINT       NOT NULL GENERATED ALWAYS AS (EXTRACT(YEAR FROM fecha)::SMALLINT) STORED,

  -- Agency & service type (denormalized, editable)
  agencia_id              UUID           REFERENCES agencias(id)       ON DELETE SET NULL,
  agencia_texto           TEXT           NOT NULL DEFAULT '',
  tipo_servicio_id        UUID           REFERENCES tipos_servicio(id) ON DELETE SET NULL,
  tipo_servicio_texto     TEXT           NOT NULL DEFAULT '',

  -- Passenger & route (free text — snapshot at time of transfer)
  nombre_pasajero         TEXT           NOT NULL DEFAULT '',
  pick_up                 TEXT           NOT NULL DEFAULT '',
  drop_off                TEXT           NOT NULL DEFAULT '',
  pax                     INTEGER        NOT NULL DEFAULT 0 CHECK (pax >= 0),

  -- Invoice tracking
  localizador             TEXT           NOT NULL DEFAULT '',
  factura                 TEXT           NOT NULL DEFAULT 'SF',
  status                  control_status NOT NULL DEFAULT 'PENDIENTE',

  -- Financials (IVA = 13% in Costa Rica; total NOT generated
  -- because ControlModal allows manual override)
  subtotal                NUMERIC(10,2)  NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  iva                     NUMERIC(10,2)  NOT NULL DEFAULT 0 CHECK (iva >= 0),
  total                   NUMERIC(10,2)  NOT NULL DEFAULT 0 CHECK (total >= 0),

  -- Optional link back to the originating servicio
  servicio_id             UUID           REFERENCES servicios(id) ON DELETE SET NULL,

  -- Audit
  created_by              UUID           REFERENCES profiles(id) ON DELETE SET NULL,
  created_at              TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_control_entries_updated_at
  BEFORE UPDATE ON control_entries
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

CREATE INDEX idx_control_anio              ON control_entries (anio);
CREATE INDEX idx_control_fecha             ON control_entries (fecha);
CREATE INDEX idx_control_status            ON control_entries (status);
CREATE INDEX idx_control_agencia_id        ON control_entries (agencia_id);
CREATE INDEX idx_control_factura           ON control_entries (factura);
CREATE INDEX idx_control_servicio_id       ON control_entries (servicio_id);
CREATE INDEX idx_control_anio_fecha_status ON control_entries (anio, fecha, status);


-- ============================================================
-- SECTION 8: ROW LEVEL SECURITY
-- ============================================================

-- Helper: role of the calling auth.uid()
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$;

-- Helper: whether current user is active
CREATE OR REPLACE FUNCTION is_active_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT active FROM profiles WHERE id = auth.uid();
$$;

-- ── profiles ──────────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles: authenticated can read"
  ON profiles FOR SELECT TO authenticated
  USING (TRUE);

CREATE POLICY "profiles: admin can insert"
  ON profiles FOR INSERT TO authenticated
  WITH CHECK (get_my_role() = 'admin');

CREATE POLICY "profiles: admin can update any"
  ON profiles FOR UPDATE TO authenticated
  USING    (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

CREATE POLICY "profiles: user can update own"
  ON profiles FOR UPDATE TO authenticated
  USING    (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "profiles: admin can delete"
  ON profiles FOR DELETE TO authenticated
  USING (get_my_role() = 'admin');

-- ── catalogs (all 8 tables: read all, write admin only) ───────
ALTER TABLE unidades              ENABLE ROW LEVEL SECURITY;
ALTER TABLE agencias              ENABLE ROW LEVEL SECURITY;
ALTER TABLE tipos_servicio        ENABLE ROW LEVEL SECURITY;
ALTER TABLE choferes              ENABLE ROW LEVEL SECURITY;
ALTER TABLE placas                ENABLE ROW LEVEL SECURITY;
ALTER TABLE ubicaciones_recoger   ENABLE ROW LEVEL SECURITY;
ALTER TABLE ubicaciones_dejar     ENABLE ROW LEVEL SECURITY;
ALTER TABLE pasajeros_frecuentes  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "unidades: read"             ON unidades             FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "agencias: read"             ON agencias             FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "tipos_servicio: read"       ON tipos_servicio       FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "choferes: read"             ON choferes             FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "placas: read"               ON placas               FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "ubicaciones_recoger: read"  ON ubicaciones_recoger  FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "ubicaciones_dejar: read"    ON ubicaciones_dejar    FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "pasajeros_frecuentes: read" ON pasajeros_frecuentes FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "unidades: admin write"            ON unidades             FOR ALL TO authenticated USING (get_my_role() = 'admin') WITH CHECK (get_my_role() = 'admin');
CREATE POLICY "agencias: admin write"            ON agencias             FOR ALL TO authenticated USING (get_my_role() = 'admin') WITH CHECK (get_my_role() = 'admin');
CREATE POLICY "tipos_servicio: admin write"      ON tipos_servicio       FOR ALL TO authenticated USING (get_my_role() = 'admin') WITH CHECK (get_my_role() = 'admin');
CREATE POLICY "choferes: admin write"            ON choferes             FOR ALL TO authenticated USING (get_my_role() = 'admin') WITH CHECK (get_my_role() = 'admin');
CREATE POLICY "placas: admin write"              ON placas               FOR ALL TO authenticated USING (get_my_role() = 'admin') WITH CHECK (get_my_role() = 'admin');
CREATE POLICY "ubicaciones_recoger: admin write" ON ubicaciones_recoger  FOR ALL TO authenticated USING (get_my_role() = 'admin') WITH CHECK (get_my_role() = 'admin');
CREATE POLICY "ubicaciones_dejar: admin write"   ON ubicaciones_dejar    FOR ALL TO authenticated USING (get_my_role() = 'admin') WITH CHECK (get_my_role() = 'admin');
CREATE POLICY "pasajeros_frecuentes: admin write" ON pasajeros_frecuentes FOR ALL TO authenticated USING (get_my_role() = 'admin') WITH CHECK (get_my_role() = 'admin');

-- ── servicios ─────────────────────────────────────────────────
ALTER TABLE servicios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "servicios: authenticated can read"
  ON servicios FOR SELECT TO authenticated
  USING (is_active_user() = TRUE);

CREATE POLICY "servicios: authenticated can insert"
  ON servicios FOR INSERT TO authenticated
  WITH CHECK (is_active_user() = TRUE AND created_by = auth.uid());

CREATE POLICY "servicios: creator can update own"
  ON servicios FOR UPDATE TO authenticated
  USING    (created_by = auth.uid() AND is_active_user() = TRUE)
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "servicios: admin can update any"
  ON servicios FOR UPDATE TO authenticated
  USING    (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

CREATE POLICY "servicios: creator can delete own"
  ON servicios FOR DELETE TO authenticated
  USING (created_by = auth.uid() AND is_active_user() = TRUE);

CREATE POLICY "servicios: admin can delete any"
  ON servicios FOR DELETE TO authenticated
  USING (get_my_role() = 'admin');

-- ── control_entries ───────────────────────────────────────────
ALTER TABLE control_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "control_entries: authenticated can read"
  ON control_entries FOR SELECT TO authenticated
  USING (is_active_user() = TRUE);

CREATE POLICY "control_entries: authenticated can insert"
  ON control_entries FOR INSERT TO authenticated
  WITH CHECK (is_active_user() = TRUE AND created_by = auth.uid());

CREATE POLICY "control_entries: creator can update own"
  ON control_entries FOR UPDATE TO authenticated
  USING    (created_by = auth.uid() AND is_active_user() = TRUE)
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "control_entries: admin can update any"
  ON control_entries FOR UPDATE TO authenticated
  USING    (get_my_role() = 'admin')
  WITH CHECK (get_my_role() = 'admin');

CREATE POLICY "control_entries: creator can delete own"
  ON control_entries FOR DELETE TO authenticated
  USING (created_by = auth.uid() AND is_active_user() = TRUE);

CREATE POLICY "control_entries: admin can delete any"
  ON control_entries FOR DELETE TO authenticated
  USING (get_my_role() = 'admin');
