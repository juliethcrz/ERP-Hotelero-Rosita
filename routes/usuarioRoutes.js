// routes/usuarioRoutes.js
const express = require('express');
const router  = express.Router();

// Los endpoints se implementan en las siguientes actividades.
// Este archivo existe para que el servidor arranque correctamente.
router.get('/', (req, res) => {
  res.json({ modulo: 'usuario', estado: 'en desarrollo' });
});

module.exports = router;
