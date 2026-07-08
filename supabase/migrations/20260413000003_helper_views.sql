-- ============================================================
-- TransZumo - Helper Views
-- ============================================================
-- These views resolve catalog FKs to their display names so
-- the React app can SELECT * without building joins itself.
-- COALESCE(catalog.nombre, s.*_texto) ensures free-text
-- entries (where FK is NULL) still display correctly.
-- ============================================================

-- ── v_servicios ───────────────────────────────────────────────
-- Full service row with all catalog labels resolved.
-- Used by SchedulingTab to display the services table.
CREATE OR REPLACE VIEW v_servicios AS
SELECT
  s.id,
  s.fecha,
  s.hora,
  COALESCE(u.nombre,  s.unidad_texto)            AS unidad,
  COALESCE(pl.nombre, s.placa_texto)             AS placa,
  COALESCE(ch.nombre, s.chofer_texto)            AS chofer,
  s.telefono_chofer                              AS telefono,
  COALESCE(ag.nombre, s.agencia_texto)           AS agencia,
  COALESCE(ts.nombre, s.tipo_servicio_texto)     AS servicio,
  COALESCE(ur.nombre, s.recoger_texto)           AS recoger_en,
  COALESCE(ud.nombre, s.dejar_texto)             AS dejar_en,
  s.nombre_pax,
  s.cantidad,
  s.tarifa,
  s.localizador,
  s.notas_chofer,
  s.notas_generales,
  -- FK columns retained for filter dropdowns
  s.unidad_id,
  s.placa_id,
  s.chofer_id,
  s.agencia_id,
  s.tipo_servicio_id,
  s.recoger_id,
  s.dejar_id,
  s.pasajero_id,
  -- Audit
  s.created_by,
  p.name  AS created_by_name,
  s.created_at,
  s.updated_at
FROM servicios s
LEFT JOIN unidades             u  ON u.id  = s.unidad_id
LEFT JOIN placas               pl ON pl.id = s.placa_id
LEFT JOIN choferes             ch ON ch.id = s.chofer_id
LEFT JOIN agencias             ag ON ag.id = s.agencia_id
LEFT JOIN tipos_servicio       ts ON ts.id = s.tipo_servicio_id
LEFT JOIN ubicaciones_recoger  ur ON ur.id = s.recoger_id
LEFT JOIN ubicaciones_dejar    ud ON ud.id = s.dejar_id
LEFT JOIN profiles             p  ON p.id  = s.created_by;


-- ── v_control_entries ─────────────────────────────────────────
-- Full control entry row with agency and service type resolved.
-- Used by ControlTab for the billing table.
CREATE OR REPLACE VIEW v_control_entries AS
SELECT
  ce.id,
  ce.fecha,
  ce.anio,
  COALESCE(ag.nombre, ce.agencia_texto)          AS agencia,
  COALESCE(ts.nombre, ce.tipo_servicio_texto)    AS servicio,
  ce.nombre_pasajero                             AS nombre,
  ce.pick_up,
  ce.drop_off,
  ce.pax,
  ce.localizador,
  ce.factura,
  ce.status,
  ce.subtotal,
  ce.iva,
  ce.total,
  ce.servicio_id,
  ce.agencia_id,
  ce.tipo_servicio_id,
  -- Audit
  ce.created_by,
  p.name  AS created_by_name,
  ce.created_at,
  ce.updated_at
FROM control_entries ce
LEFT JOIN agencias       ag ON ag.id = ce.agencia_id
LEFT JOIN tipos_servicio ts ON ts.id = ce.tipo_servicio_id
LEFT JOIN profiles        p ON p.id  = ce.created_by;


-- ── v_control_totales_anio ────────────────────────────────────
-- Yearly aggregate totals per agency.
-- Useful for dashboard reporting (excludes ANULADA entries).
CREATE OR REPLACE VIEW v_control_totales_anio AS
SELECT
  ce.anio,
  COALESCE(ag.nombre, ce.agencia_texto)          AS agencia,
  COUNT(*)         FILTER (WHERE ce.status != 'ANULADA') AS registros,
  SUM(ce.subtotal) FILTER (WHERE ce.status != 'ANULADA') AS total_subtotal,
  SUM(ce.iva)      FILTER (WHERE ce.status != 'ANULADA') AS total_iva,
  SUM(ce.total)    FILTER (WHERE ce.status != 'ANULADA') AS total_facturado
FROM control_entries ce
LEFT JOIN agencias ag ON ag.id = ce.agencia_id
GROUP BY ce.anio, COALESCE(ag.nombre, ce.agencia_texto)
ORDER BY ce.anio DESC, total_facturado DESC;
