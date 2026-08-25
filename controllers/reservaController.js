const { validationResult } = require('express-validator');
const reservaModel    = require('../models/reservaModel');
const habitacionModel = require('../models/habitacionModel');

const getAll = async (req, res) => {
  try {
    const reservas = await reservaModel.findAll();
    return res.status(200).json({ total: reservas.length, reservas });
  } catch (err) {
    console.error('Error getAll reservas:', err.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getById = async (req, res) => {
  try {
    const reserva = await reservaModel.findById(req.params.id);
    if (!reserva) return res.status(404).json({ error: 'Reserva no encontrada' });
    return res.status(200).json({ reserva });
  } catch (err) {
    console.error('Error getById reserva:', err.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const create = async (req, res) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) return res.status(400).json({ errores: errores.array() });

  const { id_cliente, id_habitacion, fecha_entrada, fecha_salida, observaciones } = req.body;

  try {
    // Verificar disponibilidad de la habitación
    const habitacion = await habitacionModel.findById(id_habitacion);
    if (!habitacion) return res.status(404).json({ error: 'Habitación no encontrada' });
    if (habitacion.estado !== 'disponible') {
      return res.status(409).json({ error: `La habitación no está disponible (estado: ${habitacion.estado})` });
    }

    // Calcular total según noches y precio
    const msNoche = 1000 * 60 * 60 * 24;
    const noches  = Math.round((new Date(fecha_salida) - new Date(fecha_entrada)) / msNoche);
    const total   = noches * habitacion.precio_noche;

    const nueva = await reservaModel.create({
      id_cliente,
      id_habitacion,
      id_usuario: req.usuario.id,
      fecha_entrada,
      fecha_salida,
      total,
      observaciones: observaciones || null,
    });

    return res.status(201).json({
      mensaje: 'Reserva creada exitosamente',
      reserva: { ...nueva, noches, total },
    });
  } catch (err) {
    console.error('Error create reserva:', err.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const updateEstado = async (req, res) => {
  const { estado } = req.body;
  const estadosValidos = ['confirmada', 'activa', 'finalizada', 'cancelada'];
  if (!estado || !estadosValidos.includes(estado)) {
    return res.status(400).json({ error: `Estado inválido. Valores permitidos: ${estadosValidos.join(', ')}` });
  }
  try {
    const reserva = await reservaModel.updateEstado(req.params.id, estado);
    if (!reserva) return res.status(404).json({ error: 'Reserva no encontrada' });
    return res.status(200).json({ mensaje: 'Estado de reserva actualizado', reserva });
  } catch (err) {
    console.error('Error updateEstado reserva:', err.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { getAll, getById, create, updateEstado };
