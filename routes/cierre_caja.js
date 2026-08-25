// ============================================================
// ERP Hotel y Restaurante Rosita
// Módulo: Cierre de Caja — Rutas API REST
// Autor: Lidya Julieth Lozano Cruz — Ficha 2758274
// Fecha: agosto 2026
// ============================================================
const express = require('express');
const router  = express.Router();
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const db = require('../db');

/**
 * GET /api/cierre
 * Lista los cierres de caja. Solo Admin.
 */
router.get('/', verifyToken, requireRole(['Admin']), async (req, res) => {
  try {
    const result = await db.query(
      `SELECT cc.*, u.nombre AS cajero
       FROM cierre_caja cc JOIN usuarios u ON cc.id_usuario = u.id_usuario
       ORDER BY cc.fecha DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * POST /api/cierre
 * Registra el cierre del día: consolida ventas cerradas y reservas finalizadas.
 * Solo Admin.
 */
router.post('/', verifyToken, requireRole(['Admin']), async (req, res) => {
  const { fecha, observaciones } = req.body;
  const fechaCierre = fecha || new Date().toISOString().split('T')[0];
  try {
    // Sumar ventas cerradas del día
    const ventas = await db.query(
      `SELECT COALESCE(SUM(total),0) AS total
       FROM ventas WHERE estado='cerrada' AND DATE(created_at)=$1`,
      [fechaCierre]
    );
    // Sumar reservas finalizadas del día
    const reservas = await db.query(
      `SELECT COALESCE(SUM(total),0) AS total
       FROM reservas WHERE estado='finalizada' AND DATE(created_at)=$1`,
      [fechaCierre]
    );

    const result = await db.query(
      `INSERT INTO cierre_caja (fecha, id_usuario, total_ventas, total_reservas, observaciones)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [
        fechaCierre,
        req.usuario.id,
        ventas.rows[0].total,
        reservas.rows[0].total,
        observaciones || null
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
