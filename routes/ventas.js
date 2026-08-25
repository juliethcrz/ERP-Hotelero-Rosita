// ============================================================
// ERP Hotel y Restaurante Rosita
// Módulo: Ventas del Restaurante — Rutas API REST
// Autor: Lidya Julieth Lozano Cruz — Ficha 2758274
// Fecha: agosto 2026
// ============================================================
const express = require('express');
const router  = express.Router();
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const db = require('../db');

/**
 * GET /api/ventas
 * Lista ventas. Filtros: ?estado=abierta|cerrada  ?fecha=2026-08-11
 */
router.get('/', verifyToken, async (req, res) => {
  try {
    const { estado, fecha } = req.query;
    let query = `
      SELECT v.*, c.nombre AS cliente_nombre, u.nombre AS cajero_nombre
      FROM ventas v
      LEFT JOIN clientes c ON v.id_cliente = c.id_cliente
      LEFT JOIN usuarios u ON v.id_usuario = u.id_usuario`;
    const params = [];
    const conds  = [];

    if (estado) { params.push(estado);    conds.push(`v.estado = $${params.length}`); }
    if (fecha)  { params.push(fecha);     conds.push(`DATE(v.created_at) = $${params.length}`); }
    if (conds.length) query += ' WHERE ' + conds.join(' AND ');
    query += ' ORDER BY v.created_at DESC';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * GET /api/ventas/:id
 * Detalle de venta con sus ítems.
 */
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const venta = await db.query(
      `SELECT v.*, c.nombre AS cliente_nombre
       FROM ventas v LEFT JOIN clientes c ON v.id_cliente = c.id_cliente
       WHERE v.id_venta = $1`,
      [req.params.id]
    );
    if (!venta.rows.length)
      return res.status(404).json({ message: 'Venta no encontrada' });

    const items = await db.query(
      `SELECT iv.*, i.nombre AS producto
       FROM items_venta iv JOIN inventario i ON iv.id_inventario = i.id_producto
       WHERE iv.id_venta = $1`,
      [req.params.id]
    );
    res.json({ ...venta.rows[0], items: items.rows });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * POST /api/ventas
 * Abre una nueva comanda.
 */
router.post('/', verifyToken, async (req, res) => {
  const { id_cliente, tipo, mesa } = req.body;
  if (!tipo) return res.status(400).json({ message: 'El tipo de venta es obligatorio' });
  try {
    const result = await db.query(
      `INSERT INTO ventas (id_cliente, id_usuario, tipo, mesa, estado, total)
       VALUES ($1,$2,$3,$4,'abierta',0) RETURNING *`,
      [id_cliente || null, req.usuario.id, tipo, mesa || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * POST /api/ventas/:id/items
 * Agrega un ítem a la venta abierta y actualiza el total.
 */
router.post('/:id/items', verifyToken, async (req, res) => {
  const { id_inventario, cantidad, precio_unitario, descripcion } = req.body;
  try {
    await db.query('BEGIN');

    const item = await db.query(
      `INSERT INTO items_venta (id_venta, id_inventario, descripcion, cantidad, precio_unitario)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [req.params.id, id_inventario, descripcion, cantidad, precio_unitario]
    );

    // Recalcular total de la venta
    await db.query(
      `UPDATE ventas SET total = (
         SELECT COALESCE(SUM(cantidad * precio_unitario),0) FROM items_venta WHERE id_venta=$1
       ) WHERE id_venta=$1`,
      [req.params.id]
    );

    await db.query('COMMIT');
    res.status(201).json(item.rows[0]);
  } catch (err) {
    await db.query('ROLLBACK');
    res.status(500).json({ message: err.message });
  }
});

/**
 * PUT /api/ventas/:id/cerrar
 * Cierra la venta y descuenta el stock del inventario.
 */
router.put('/:id/cerrar', verifyToken, async (req, res) => {
  try {
    await db.query('BEGIN');

    // Obtener ítems de la venta
    const items = await db.query(
      'SELECT id_inventario, cantidad FROM items_venta WHERE id_venta=$1',
      [req.params.id]
    );

    // Descontar stock
    for (const item of items.rows) {
      await db.query(
        'UPDATE inventario SET stock = stock - $1 WHERE id_producto = $2',
        [item.cantidad, item.id_inventario]
      );
    }

    // Cerrar la venta
    const result = await db.query(
      `UPDATE ventas SET estado='cerrada' WHERE id_venta=$1 AND estado='abierta' RETURNING *`,
      [req.params.id]
    );
    if (!result.rows.length) {
      await db.query('ROLLBACK');
      return res.status(400).json({ message: 'La venta no existe o ya está cerrada' });
    }

    await db.query('COMMIT');
    res.json({ message: 'Venta cerrada', venta: result.rows[0] });
  } catch (err) {
    await db.query('ROLLBACK');
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
