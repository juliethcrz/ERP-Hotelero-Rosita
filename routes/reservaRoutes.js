const express = require('express');
const { body } = require('express-validator');
const router  = express.Router();
const reservaController = require('../controllers/reservaController');
const { verificarToken } = require('../middlewares/authMiddleware');
const { permitirRoles }  = require('../middlewares/roleMiddleware');

// GET /api/reservas           — lista todas las reservas
router.get('/', verificarToken, reservaController.getAll);

// GET /api/reservas/:id       — detalle de una reserva
router.get('/:id', verificarToken, reservaController.getById);

// POST /api/reservas          — crear reserva (Admin o Recepcionista)
router.post('/',
  verificarToken,
  permitirRoles('Admin', 'Recepcionista'),
  [
    body('id_cliente').isInt({ min: 1 }).withMessage('Cliente inválido'),
    body('id_habitacion').isInt({ min: 1 }).withMessage('Habitación inválida'),
    body('fecha_entrada').isDate().withMessage('Fecha de entrada inválida'),
    body('fecha_salida').isDate().withMessage('Fecha de salida inválida'),
  ],
  reservaController.create
);

// PUT /api/reservas/:id/estado — actualizar estado (Admin o Recepcionista)
router.put('/:id/estado',
  verificarToken,
  permitirRoles('Admin', 'Recepcionista'),
  reservaController.updateEstado
);

module.exports = router;
