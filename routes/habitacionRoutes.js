const express = require('express');
const { body } = require('express-validator');
const router  = express.Router();
const habitacionController = require('../controllers/habitacionController');
const { verificarToken } = require('../middlewares/authMiddleware');
const { permitirRoles }  = require('../middlewares/roleMiddleware');

// GET /api/habitaciones              — lista todas las habitaciones (autenticado)
router.get('/',            verificarToken, habitacionController.getAll);

// GET /api/habitaciones/tipos        — lista tipos de habitación (autenticado)
router.get('/tipos',       verificarToken, habitacionController.getTipos);

// GET /api/habitaciones/disponibles  — filtra por fechas (?fecha_entrada=&fecha_salida=)
router.get('/disponibles', verificarToken, habitacionController.getDisponibles);

// GET /api/habitaciones/:id          — detalle de una habitación
router.get('/:id',         verificarToken, habitacionController.getById);

// POST /api/habitaciones             — crear habitación (solo Admin)
router.post('/',
  verificarToken,
  permitirRoles('Admin'),
  [
    body('numero').notEmpty().withMessage('El número de habitación es obligatorio'),
    body('id_tipo').isInt({ min: 1 }).withMessage('Tipo de habitación inválido'),
    body('piso').isInt({ min: 1 }).withMessage('El piso debe ser un número entero positivo'),
  ],
  habitacionController.create
);

// PATCH /api/habitaciones/:id/estado — cambiar estado (Admin o Recepcionista)
router.patch('/:id/estado',
  verificarToken,
  permitirRoles('Admin', 'Recepcionista'),
  habitacionController.updateEstado
);

module.exports = router;
