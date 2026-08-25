const { validationResult } = require('express-validator');
const habitacionModel = require('../models/habitacionModel');

const getAll = async (req, res) => {
  try {
    const habitaciones = await habitacionModel.findAll();
    return res.status(200).json({ total: habitaciones.length, habitaciones });
  } catch (err) {
    console.error('Error getAll habitaciones:', err.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getById = async (req, res) => {
  try {
    const habitacion = await habitacionModel.findById(req.params.id);
    if (!habitacion) return res.status(404).json({ error: 'Habitación no encontrada' });
    return res.status(200).json({ habitacion });
  } catch (err) {
    console.error('Error getById habitacion:', err.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getDisponibles = async (req, res) => {
  const { fecha_entrada, fecha_salida } = req.query;
  if (!fecha_entrada || !fecha_salida) {
    return res.status(400).json({ error: 'Se requieren fecha_entrada y fecha_salida' });
  }
  try {
    const disponibles = await habitacionModel.findDisponibles(fecha_entrada, fecha_salida);
    return res.status(200).json({ total: disponibles.length, habitaciones: disponibles });
  } catch (err) {
    console.error('Error getDisponibles:', err.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getTipos = async (req, res) => {
  try {
    const tipos = await habitacionModel.findTipos();
    return res.status(200).json({ tipos });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const create = async (req, res) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) return res.status(400).json({ errores: errores.array() });
  try {
    const nueva = await habitacionModel.create(req.body);
    return res.status(201).json({ mensaje: 'Habitación creada', habitacion: nueva });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Ya existe una habitación con ese número' });
    console.error('Error create habitacion:', err.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const updateEstado = async (req, res) => {
  const { estado } = req.body;
  const estadosValidos = ['disponible', 'ocupada', 'mantenimiento', 'reservada'];
  if (!estado || !estadosValidos.includes(estado)) {
    return res.status(400).json({ error: `Estado inválido. Valores permitidos: ${estadosValidos.join(', ')}` });
  }
  try {
    const habitacion = await habitacionModel.updateEstado(req.params.id, estado);
    if (!habitacion) return res.status(404).json({ error: 'Habitación no encontrada' });
    return res.status(200).json({ mensaje: 'Estado actualizado', habitacion });
  } catch (err) {
    console.error('Error updateEstado habitacion:', err.message);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { getAll, getById, getDisponibles, getTipos, create, updateEstado };
