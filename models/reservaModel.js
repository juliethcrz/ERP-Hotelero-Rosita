const pool = require('../config/db');

const findAll = async () => {
  const result = await pool.query(`
    SELECT r.id, r.fecha_entrada, r.fecha_salida, r.estado, r.total, r.observaciones,
           c.nombre AS cliente, c.numero_documento,
           h.numero AS habitacion,
           t.nombre AS tipo_habitacion
    FROM reservas r
    JOIN clientes    c ON r.id_cliente    = c.id
    JOIN habitaciones h ON r.id_habitacion = h.id
    JOIN tipo_habitacion t ON h.id_tipo   = t.id
    ORDER BY r.created_at DESC
  `);
  return result.rows;
};

const findById = async (id) => {
  const result = await pool.query(`
    SELECT r.*, c.nombre AS cliente, c.numero_documento, c.telefono,
           h.numero AS habitacion, t.nombre AS tipo_habitacion, t.precio_noche
    FROM reservas r
    JOIN clientes      c ON r.id_cliente    = c.id
    JOIN habitaciones  h ON r.id_habitacion = h.id
    JOIN tipo_habitacion t ON h.id_tipo     = t.id
    WHERE r.id = $1
  `, [id]);
  return result.rows[0] || null;
};

const create = async ({ id_cliente, id_habitacion, id_usuario, fecha_entrada, fecha_salida, total, observaciones }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Insertar reserva
    const res = await client.query(
      `INSERT INTO reservas (id_cliente, id_habitacion, id_usuario, fecha_entrada, fecha_salida, estado, total, observaciones)
       VALUES ($1, $2, $3, $4, $5, 'confirmada', $6, $7) RETURNING *`,
      [id_cliente, id_habitacion, id_usuario, fecha_entrada, fecha_salida, total, observaciones]
    );
    // Cambiar estado de la habitación a reservada
    await client.query(
      `UPDATE habitaciones SET estado = 'reservada' WHERE id = $1`, [id_habitacion]
    );
    await client.query('COMMIT');
    return res.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const updateEstado = async (id, estado) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const res = await client.query(
      `UPDATE reservas SET estado = $1 WHERE id = $2 RETURNING *`,
      [estado, id]
    );
    const reserva = res.rows[0];
    if (!reserva) { await client.query('ROLLBACK'); return null; }
    // Actualizar estado de habitación según el nuevo estado de la reserva
    let nuevoEstadoHab = null;
    if (estado === 'activa')      nuevoEstadoHab = 'ocupada';
    if (estado === 'finalizada')  nuevoEstadoHab = 'disponible';
    if (estado === 'cancelada')   nuevoEstadoHab = 'disponible';
    if (nuevoEstadoHab) {
      await client.query(
        `UPDATE habitaciones SET estado = $1 WHERE id = $2`,
        [nuevoEstadoHab, reserva.id_habitacion]
      );
    }
    await client.query('COMMIT');
    return reserva;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { findAll, findById, create, updateEstado };
