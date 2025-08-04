const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db");

const SECRET_KEY = "tu_clave_secreta_segura";

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ error: "Correo y contraseña son obligatorios" });
  }

  const sql = "SELECT * FROM usuario WHERE email = ?";
  db.query(sql, [email], async (err, results) => {
    if (err) {
      console.error("Error en la consulta:", err);
      return res.status(500).json({ error: "Error interno del servidor" });
    }

    if (results.length === 0) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const usuario = results[0];

    try {
      const passwordValida = await bcrypt.compare(password, usuario.password);
      if (!passwordValida) {
        return res.status(401).json({ error: "Credenciales inválidas" });
      }

      const token = jwt.sign(
        {
          id: usuario.id,
          rol: usuario.rol,
          nombre: usuario.nombre,
          apellido: usuario.apellido,
        },
        SECRET_KEY,
        { expiresIn: "4h" }
      );

      return res.json({
        token,
        usuario: {
          id: usuario.id,
          nombre: usuario.nombre,
          apellido: usuario.apellido,
          correo: usuario.email,
          rol: usuario.rol,
        },
      });
    } catch (e) {
      console.error("Error al comparar contraseña:", e);
      return res
        .status(500)
        .json({ error: "Error al procesar la autenticación" });
    }
  });
});

module.exports = router;
