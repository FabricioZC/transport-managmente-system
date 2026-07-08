-- ============================================================
-- TransZumo - Seed Data
-- Run AFTER 20260413000001_create_schema.sql
-- ============================================================

-- ── Unidades ──────────────────────────────────────────────────
INSERT INTO unidades (nombre) VALUES
  ('HIACE'),
  ('COASTER'),
  ('YUTONG')
ON CONFLICT (nombre) DO NOTHING;

-- ── Agencias ──────────────────────────────────────────────────
INSERT INTO agencias (nombre) VALUES
  ('PREMIO'),
  ('NACIONALES'),
  ('JAVIER PEREZ'),
  ('SWISS TRAVEL'),
  ('EXPLORE CR'),
  ('TUI')
ON CONFLICT (nombre) DO NOTHING;

-- ── Tipos de Servicio ─────────────────────────────────────────
INSERT INTO tipos_servicio (nombre) VALUES
  ('IN'),
  ('OUT'),
  ('TRF RT'),
  ('TOUR'),
  ('DINE AROUND'),
  ('SHUTTLE'),
  ('PRIVATE')
ON CONFLICT (nombre) DO NOTHING;

-- ── Choferes ──────────────────────────────────────────────────
INSERT INTO choferes (nombre, telefono) VALUES
  ('Juan Pérez',      '8330-3956'),
  ('María Rodríguez', '8888-1122'),
  ('Carlos Jiménez',  '');

-- ── Placas ────────────────────────────────────────────────────
INSERT INTO placas (nombre) VALUES
  ('GB 3005'),
  ('SJO 1821'),
  ('TUR 7788'),
  ('PZ 4411'),
  ('GB 9901')
ON CONFLICT (nombre) DO NOTHING;

-- ── Ubicaciones de Recogida ───────────────────────────────────
INSERT INTO ubicaciones_recoger (nombre) VALUES
  ('SJO Aeropuerto'),
  ('JW Marriott'),
  ('Westin Conchal'),
  ('Hotel Presidente'),
  ('Hotel Tamarindo Diria'),
  ('La Fortuna Downtown')
ON CONFLICT (nombre) DO NOTHING;

-- ── Ubicaciones de Entrega ────────────────────────────────────
INSERT INTO ubicaciones_dejar (nombre) VALUES
  ('Tabacón'),
  ('Arenal Springs'),
  ('Liberia Aeropuerto (LIR)'),
  ('San José Centro'),
  ('Tamarindo'),
  ('Conchal')
ON CONFLICT (nombre) DO NOTHING;

-- ── Pasajeros Frecuentes ──────────────────────────────────────
INSERT INTO pasajeros_frecuentes (nombre) VALUES
  ('WRTC'),
  ('Smith Family'),
  ('Johnson'),
  ('García'),
  ('Brown'),
  ('Martínez')
ON CONFLICT (nombre) DO NOTHING;


-- ============================================================
-- USUARIOS POR DEFECTO
-- ============================================================
-- Los usuarios requieren una entrada en auth.users primero.
-- Supabase no permite insertar directamente en auth.users
-- desde una migration. Sigue estos pasos:
--
-- OPCIÓN A — Dashboard de Supabase:
--   Authentication → Users → "Invite user" o "Add user"
--   Crear los 3 usuarios con estos emails y contraseñas:
--     admin@transzumo.local      / admin2024
--     operador@transzumo.local   / trans2024
--     supervisor@transzumo.local / super2024
--
-- OPCIÓN B — Supabase CLI:
--   supabase auth admin create-user \
--     --email admin@transzumo.local \
--     --password admin2024
--   (repetir para los otros dos)
--
-- OPCIÓN C — En la app React (después de integrar supabase-js):
--   supabase.auth.signUp({ email, password })
--
-- Luego de crear los usuarios en Auth, ejecuta el bloque
-- de abajo reemplazando los UUIDs con los reales:
-- ============================================================

-- DO $$
-- DECLARE
--   v_admin_id      UUID := 'REEMPLAZA-CON-UUID-REAL-ADMIN';
--   v_operador_id   UUID := 'REEMPLAZA-CON-UUID-REAL-OPERADOR';
--   v_supervisor_id UUID := 'REEMPLAZA-CON-UUID-REAL-SUPERVISOR';
-- BEGIN
--   INSERT INTO profiles (id, name, username, role, active) VALUES
--     (v_admin_id,      'Administrador', 'admin',      'admin',    TRUE),
--     (v_operador_id,   'Operador',      'operador',   'operator', TRUE),
--     (v_supervisor_id, 'Supervisor',    'supervisor', 'admin',    TRUE)
--   ON CONFLICT (id) DO NOTHING;
-- END $$;


-- ============================================================
-- VERIFICACIÓN (descomentar para correr después del seed)
-- ============================================================
-- SELECT 'unidades'             AS tabla, COUNT(*) FROM unidades
-- UNION ALL SELECT 'agencias',            COUNT(*) FROM agencias
-- UNION ALL SELECT 'tipos_servicio',      COUNT(*) FROM tipos_servicio
-- UNION ALL SELECT 'choferes',            COUNT(*) FROM choferes
-- UNION ALL SELECT 'placas',              COUNT(*) FROM placas
-- UNION ALL SELECT 'ubicaciones_recoger', COUNT(*) FROM ubicaciones_recoger
-- UNION ALL SELECT 'ubicaciones_dejar',   COUNT(*) FROM ubicaciones_dejar
-- UNION ALL SELECT 'pasajeros_frecuentes',COUNT(*) FROM pasajeros_frecuentes
-- UNION ALL SELECT 'profiles',            COUNT(*) FROM profiles;
