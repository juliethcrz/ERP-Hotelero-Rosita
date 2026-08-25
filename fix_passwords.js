const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'hotel_rosita',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

async function main() {
  const hash = await bcrypt.hash('admin123', 10);
  await pool.query(
    "UPDATE usuarios SET password_hash = $1 WHERE email IN ('admin@hotelrosita.com','recepcion@hotelrosita.com','bodega@hotelrosita.com')",
    [hash]
  );
  const { rows } = await pool.query("SELECT nombre, email, rol FROM usuarios");
  require('fs').writeFileSync('fix_result.txt', 'Usuarios actualizados:\n' + JSON.stringify(rows, null, 2));
  await pool.end();
  console.log('Listo');
}
main().catch(e => { require('fs').writeFileSync('fix_result.txt', 'Error: ' + e.message); process.exit(1); });
