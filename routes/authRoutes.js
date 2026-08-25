const express    = require('express');
const { body }   = require('express-validator');
const router     = express.Router();

const authController  = require('../controllers/authController');
const { verificarToken } = require('../middlewares/authMiddleware');
const { permitirRoles }  = require('../middlewares/roleMiddleware');

/**
 * POST /auth/login
 * Pública — no requiere token.
 */
router.post(
  '/login',
  [
    body('email')
      .isEmail().withMessage('Debe ser un correo válido')
      .normalizeEmail(),
    body('password')
      .notEmpty().withMessage('La contraseña es obligatoria')
      .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  ],
  authController.login
);

/**
 * POST /auth/register
 * Protegida — solo Admin puede crear nuevos usuarios.
 */
router.post(
  '/register',
  verificarToken,
  permitirRoles('Admin'),
  [
    body('nombre')
      .notEmpty().withMessage('El nombre es obligatorio')
      .isLength({ max: 100 }),
    body('email')
      .isEmail().withMessage('Debe ser un correo válido')
      .normalizeEmail(),
    body('password')
      .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
    body('rol')
      .isIn(['Admin', 'Recepcionista', 'JefeBodega'])
      .withMessage('Rol inválido. Valores permitidos: Admin, Recepcionista, JefeBodega'),
  ],
  authController.register
);

/**
 * GET /auth/perfil
 * Protegida — cualquier usuario autenticado puede consultar su perfil.
 */
router.get('/perfil', verificarToken, authController.getPerfil);

module.exports = router;
