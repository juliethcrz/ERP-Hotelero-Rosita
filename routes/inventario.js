// ============================================================
// ERP Hotel y Restaurante Rosita
// Módulo: Inventario — Rutas API REST
// Autor: Lidya Julieth Lozano Cruz — Ficha 2758274
// Fecha: agosto 2026
// ============================================================
const express = require('express');
const router  = express.Router();
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const db = require('../db');

/**
 * GET /api/inventario
 * Lista todos los productos. Soporta filtros:
 *   ?categoria=Bebidas
 *   ?stock_bajo=true   → solo productos con stock <= stock_minimo
 */
router.get('/', verifyToken, async (req, res) => {
  try {
    const { categoria, stock_bajo } = req.query;
    let query = 'SELECT * FROM inventario';
    const params = [];
    const conds  = [];

    if (categoria) {
      params.push(categoria);
      conds.push(`categoria = $${params.length}`);
    }
    if (stock_bajo === 'true') {
      conds.push('stock <= stock_minimo');
    }
    if (conds.length) query += ' WHERE ' + conds.join(' AND ');
    query += ' ORDER BY categoria, nombre';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('❌ GET /api/inventario:', err.message);
    res.status(500).json({ message: 'Error al obtener inventario' });
  }
});

/**
 * GET /api/inventario/:id
 * Obtiene un producto por su ID.
 */
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM inventario WHERE id_producto = $1',
      [req.params.id]
    );
    if (!result.rows.length)
      return res.status(404).json({ message: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * POST /api/inventario
 * Crea un nuevo producto en el inventario.
 * Roles permitidos: Admin, JefeBodega
 */
router.post('/', verifyToken, requireRole(['Admin', 'JefeBodega']), async (req, res) => {
  const { nombre, categoria, precio_costo, precio_venta, stock, stock_minimo, unidad } = req.body;
  if (!nombre || !precio_venta || !stock_minimo)
    return res.status(400).json({ message: 'Faltan campos obligatorios' });
  try {
    const result = await db.query(
      `INSERT INTO inventario
         (nombre, categoria, precio_costo, precio_venta, stock, stock_minimo, unidad)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [nombre, categoria, precio_costo, precio_venta, stock || 0, stock_minimo, unidad]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * PUT /api/inventario/:id
 * Actualiza los datos de un producto existente.
 * Roles permitidos: Admin, JefeBodega
 */
router.put('/:id', verifyToken, requireRole(['Admin', 'JefeBodega']), async (req, res) => {
  const { nombre, categoria, precio_costo, precio_venta, stock, stock_minimo, unidad } = req.body;
  try {
    const result = await db.query(
      `UPDATE inventario
       SET nombre=$1, categoria=$2, precio_costo=$3, precio_venta=$4,
           stock=$5, stock_minimo=$6, unidad=$7
       WHERE id_producto=$8 RETURNING *`,
      [nombre, categoria, precio_costo, precio_venta, stock, stock_minimo, unidad, req.params.id]
    );
    if (!result.rows.length)
      return res.status(404).json({ message: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * DELETE /api/inventario/:id
 * Elimina un producto. Solo Admin.
 */
router.delete('/:id', verifyToken, requireRole(['Admin']), async (req, res) => {
  try {
    const result = await db.query(
      'DELETE FROM inventario WHERE id_producto=$1 RETURNING nombre',
      [req.params.id]
    );
    if (!result.rows.length)
      return res.status(404).json({ message: 'Producto no encontrado' });
    res.json({ message: `Producto "${result.rows[0].nombre}" eliminado` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
