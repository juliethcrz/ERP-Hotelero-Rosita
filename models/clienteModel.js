const pool = require('../config/db');

const findAll = async () => {
  const result = await pool.query(
    'SELECT * FROM clientes ORDER BY nombre'
  );
  return result.rows;
};

const findById = async (id) => {
  const result = await pool.query(
    'SELECT * FROM clientes WHERE id = $1', [id]
  );
  return result.rows[0] || null;
};

const findByDocumento = async (numero_documento) => {
  const result = await pool.query(
    'SELECT * FROM clientes WHERE numero_documento = $1', [numero_documento]
  );
  return result.rows[0] || null;
};

const create = async ({ nombre, tipo_documento, numero_documento, email, telefono }) => {
  const result = await pool.query(
    `INSERT INTO clientes (nombre, tipo_documento, numero_documento, email, telefono)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [nombre, tipo_documento, numero_documento, email, telefono]
  );
  return result.rows[0];
};

module.exports = { findAll, findById, findByDocumento, create };
