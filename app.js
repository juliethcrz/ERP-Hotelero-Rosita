// app.js
// Configuración de Express y middlewares globales
const express = require('express');
const cors    = require('cors');
const path    = require('path');
require('dotenv').config();

const app = express();

// ── Middlewares globales ──────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ── Motor de vistas ───────────────────────────────────────
// Las vistas son archivos HTML servidos como estáticos.
// Las rutas de la API devuelven JSON.

// ── Rutas de la API ───────────────────────────────────────
app.use('/auth',            require('./routes/authRoutes'));
app.use('/api/usuarios',    require('./routes/usuarioRoutes'));
app.use('/api/habitaciones',require('./routes/habitacionRoutes'));
app.use('/api/clientes',    require('./routes/clienteRoutes'));
app.use('/api/reservas',    require('./routes/reservaRoutes'));
app.use('/api/ventas',      require('./routes/ventaRoutes'));
app.use('/api/inventario',  require('./routes/inventarioRoutes'));
app.use('/api/caja',        require('./routes/cajaRoutes'));

// ── Ruta raíz → pantalla de login ────────────────────────
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

// ── Health check ─────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'OK', sistema: 'ERP Hotel y Restaurante Rosita', version: '1.0.0' });
});

// ── Manejo de rutas no encontradas ────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

module.exports = app;
