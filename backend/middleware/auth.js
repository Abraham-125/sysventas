const jwt = require("jsonwebtoken");
const SECRET_KEY = "tu_clave_secreta_segura";

function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: "Token no proporcionado" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.usuario = decoded;
    next();
  } catch (error) {
    console.error("Error al verificar token:", error.message); // Manejo explícito
    return res.status(401).json({ error: "Token inválido o expirado" });
  }
}

module.exports = verificarToken;
