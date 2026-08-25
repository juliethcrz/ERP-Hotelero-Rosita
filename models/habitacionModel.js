const pool = require('../config/db');

const findAll = async () => {
  const result = await pool.query(`
    SELECT h.id, h.numero, h.estado, h.piso,
           t.nombre AS tipo, t.precio_noche, t.capacidad
    FROM habitaciones h
    JOIN tipo_habitacion t ON h.id_tipo = t.id
    ORDER BY h.numero
  `);
  return result.rows;
};

const findById = async (id) => {
  const result = await pool.query(`
    SELECT h.*, t.nombre AS tipo, t.precio_noche, t.capacidad, t.descripcion AS tipo_descripcion
    FROM habitaciones h
    JOIN tipo_habitacion t ON h.id_tipo = t.id
    WHERE h.id = $1
  `, [id]);
  return result.rows[0] || null;
};

const findDisponibles = async (fecha_entrada, fecha_salida) => {
  const result = await pool.query(`
    SELECT h.id, h.numero, h.piso, t.nombre AS tipo, t.precio_noche, t.capacidad
    FROM habitaciones h
    JOIN tipo_habitacion t ON h.id_tipo = t.id
    WHERE h.estado = 'disponible'
      AND h.id NOT IN (
        SELECT r.id_habitacion FROM reservas r
        WHERE r.estado NOT IN ('cancelada','finalizada')
          AND r.fecha_entrada < $2
          AND r.fecha_salida  > $1
      )
    ORDER BY h.numero
  `, [fecha_entrada, fecha_salida]);
  return result.rows;
};

const create = async ({ numero, id_tipo, piso }) => {
  const result = await pool.query(
    `INSERT INTO habitaciones (numero, id_tipo, piso)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [numero, id_tipo, piso]
  );
  return result.rows[0];
};

const updateEstado = async (id, estado) => {
  const result = await pool.query(
    `UPDATE habitaciones SET estado = $1 WHERE id = $2 RETURNING *`,
    [estado, id]
  );
  return result.rows[0] || null;
};

const findTipos = async () => {
  const result = await pool.query('SELECT * FROM tipo_habitacion ORDER BY precio_noche');
  return result.rows;
};

module.exports = { findAll, findById, findDisponibles, create, updateEstado, findTipos };
