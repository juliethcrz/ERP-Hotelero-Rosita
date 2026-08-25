const express = require('express');
const { body } = require('express-validator');
const { validationResult } = require('express-validator');
const router = express.Router();
const clienteModel = require('../models/clienteModel');
const { verificarToken } = require('../middlewares/authMiddleware');
const { permitirRoles }  = require('../middlewares/roleMiddleware');

// GET /api/clientes
router.get('/', verificarToken, async (req, res) => {
  try {
    const clientes = await clienteModel.findAll();
    return res.status(200).json({ total: clientes.length, clientes });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// GET /api/clientes/:id
router.get('/:id', verificarToken, async (req, res) => {
  try {
    const cliente = await clienteModel.findById(req.params.id);
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });
    return res.status(200).json({ cliente });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST /api/clientes
router.post('/',
  verificarToken,
  permitirRoles('Admin', 'Recepcionista'),
  [
    body('nombre').notEmpty().withMessage('El nombre es obligatorio'),
    body('tipo_documento').isIn(['CC','CE','PA','NIT']).withMessage('Tipo de documento inválido'),
    body('numero_documento').notEmpty().withMessage('El número de documento es obligatorio'),
  ],
  async (req, res) => {
    const errores = validationResult(req);
    if (!errores.isEmpty()) return res.status(400).json({ errores: errores.array() });
    try {
      const existe = await clienteModel.findByDocumento(req.body.numero_documento);
      if (existe) return res.status(409).json({ error: 'Ya existe un cliente con ese documento' });
      const nuevo = await clienteModel.create(req.body);
      return res.status(201).json({ mensaje: 'Cliente creado', cliente: nuevo });
    } catch (err) {
      return res.status(500).json({ error: 'Error interno del servidor' });
    }
  }
);

module.exports = router;
