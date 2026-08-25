// ============================================================
// ERP Hotel y Restaurante Rosita
// Módulo: Cierre de Caja — Rutas API REST
// Autor: Lidya Julieth Lozano Cruz — Ficha 2758274
// Fecha: agosto 2026
// ============================================================
const express        = require('express');
const router         = express.Router();
const { verificarToken } = require('../middlewares/authMiddleware');
const { permitirRoles }  = require('../middlewares/roleMiddleware');
const db             = require('../config/db');

// GET /api/caja — Lista cierres de caja (solo Admin)
router.get('/', verificarToken, permitirRoles('Admin'), async (req, res) => {
  try {
    const result = await db.query(
      `SELECT cc.*, u.nombre AS cajero
       FROM cierre_caja cc JOIN usuarios u ON cc.id_usuario = u.id_usuario
       ORDER BY cc.fecha DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/caja — Registra el cierre del día (solo Admin)
router.post('/', verificarToken, permitirRoles('Admin'), async (req, res) => {
  const { fecha, observaciones } = req.body;
  const fechaCierre = fecha || new Date().toISOString().split('T')[0];
  try {
    const ventas = await db.query(
      `SELECT COALESCE(SUM(total),0) AS total FROM ventas
       WHERE estado='cerrada' AND DATE(created_at)=$1`,
      [fechaCierre]
    );
    const reservas = await db.query(
      `SELECT COALESCE(SUM(total),0) AS total FROM reservas
       WHERE estado='finalizada' AND DATE(created_at)=$1`,
      [fechaCierre]
    );
    const result = await db.query(
      `INSERT INTO cierre_caja (fecha, id_usuario, total_ventas, total_reservas, observaciones)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [fechaCierre, req.usuario.id,
       ventas.rows[0].total, reservas.rows[0].total, observaciones || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
