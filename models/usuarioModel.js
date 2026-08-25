const pool = require('../config/db');

/**
 * Busca un usuario por su correo electrónico.
 * Retorna el registro completo (incluye password_hash para validación).
 */
const findByEmail = async (email) => {
  const result = await pool.query(
    'SELECT * FROM usuarios WHERE email = $1 AND activo = TRUE',
    [email]
  );
  return result.rows[0] || null;
};

/**
 * Busca un usuario por su ID.
 * Excluye el hash de contraseña para respuestas públicas.
 */
const findById = async (id) => {
  const result = await pool.query(
    'SELECT id, nombre, email, rol, activo, created_at FROM usuarios WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
};

/**
 * Crea un nuevo usuario en la base de datos.
 * El password_hash debe llegar ya cifrado con bcrypt.
 */
const create = async ({ nombre, email, password_hash, rol }) => {
  const result = await pool.query(
    `INSERT INTO usuarios (nombre, email, password_hash, rol)
     VALUES ($1, $2, $3, $4)
     RETURNING id, nombre, email, rol, created_at`,
    [nombre, email, password_hash, rol]
  );
  return result.rows[0];
};

/**
 * Retorna todos los usuarios activos (sin exponer password_hash).
 */
const findAll = async () => {
  const result = await pool.query(
    'SELECT id, nombre, email, rol, activo, created_at FROM usuarios ORDER BY created_at DESC'
  );
  return result.rows;
};

module.exports = { findByEmail, findById, create, findAll };
