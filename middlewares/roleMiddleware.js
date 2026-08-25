// middlewares/roleMiddleware.js
// Controla el acceso según el rol del usuario autenticado
const permitirRoles = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({ error: 'No autenticado' });
    }
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        error: `Acceso denegado: se requiere uno de los roles [${rolesPermitidos.join(', ')}]`
      });
    }
    next();
  };
};

module.exports = { permitirRoles };
