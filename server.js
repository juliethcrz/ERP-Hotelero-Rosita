// server.js
// Punto de entrada del servidor
const app = require('./app');
require('dotenv').config();

// Importar la conexión para verificarla al arrancar
require('./config/db');

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log('==============================================');
  console.log('  ERP Hotel y Restaurante Rosita');
  console.log(`  Servidor corriendo en http://localhost:${PORT}`);
  console.log('==============================================');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Error: el puerto ${PORT} ya está en uso.`);
    console.error(`   Usa restart_server.bat para detener el proceso anterior y reiniciar.\n`);
  } else {
    console.error('Error al iniciar el servidor:', err.message);
  }
  process.exit(1);
});
