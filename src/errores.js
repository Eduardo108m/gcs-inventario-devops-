function enviarError(res, estado, codigo, mensaje) {
  return res.status(estado).json({ error: { codigo, mensaje } });
}

function manejarError(err, _req, res, next) {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.parse.failed') {
    return enviarError(res, 400, 'JSON_INVALIDO', 'JSON mal formado');
  }
  if (err.type === 'entity.too.large') {
    return enviarError(res, 413, 'CUERPO_EXCESIVO', 'Límite de tamaño excedido (16 KiB)');
  }
  return enviarError(res, 500, 'INTERNO', 'Error interno');
}

module.exports = { enviarError, manejarError };
