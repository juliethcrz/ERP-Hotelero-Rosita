const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const usuarioModel = require('../models/usuarioModel');

/**
 * POST /auth/login
 * Valida credenciales y devuelve un token JWT con 8 horas de vigencia.
 */
const login = async (req, res) => {
  // 1. Validar campos del cuerpo de la solicitud
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({ errores: errores.array() });
  }

  const { email, password } = req.body;

  try {
    // 2. Verificar que el usuario exista y esté activo
    const usuario = await usuarioModel.findByEmail(email);
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // 3. Comparar contraseña con el hash almacenado
    const passwordValida = await bcrypt.compare(password, usuario.password_hash);
    if (!passwordValida) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // 4. Generar token JWT
    const payload = {
      id:     usuario.id,
      nombre: usuario.nombre,
      rol:    usuario.rol,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    });

    // 5. Responder con el token y datos básicos del usuario
    return res.status(200).json({
      mensaje: 'Inicio de sesión exitoso',
      token,
      usuario: {
        id:     usuario.id,
        nombre: usuario.nombre,
        email:  usuario.email,
        rol:    usuario.rol,
      },
    });
  } catch (err) {
    console.error('Error en login:', err.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

/**
 * POST /auth/register
 * Crea un nuevo usuario. Solo accesible para el rol Admin.
 */
const register = async (req, res) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({ errores: errores.array() });
  }

  const { nombre, email, password, rol } = req.body;

  try {
    // Verificar que el email no esté en uso
    const existe = await usuarioModel.findByEmail(email);
    if (existe) {
      return res.status(409).json({ error: 'Ya existe un usuario con ese correo' });
    }

    // Cifrar contraseña con 10 rondas de salt
    const password_hash = await bcrypt.hash(password, 10);

    const nuevoUsuario = await usuarioModel.create({ nombre, email, password_hash, rol });

    return res.status(201).json({
      mensaje:  'Usuario creado exitosamente',
      usuario: nuevoUsuario,
    });
  } catch (err) {
    console.error('Error en register:', err.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

/**
 * GET /auth/perfil
 * Retorna los datos del usuario autenticado a partir del token JWT.
 */
const getPerfil = async (req, res) => {
  try {
    const usuario = await usuarioModel.findById(req.usuario.id);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    return res.status(200).json({ usuario });
  } catch (err) {
    console.error('Error en getPerfil:', err.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { login, register, getPerfil };
