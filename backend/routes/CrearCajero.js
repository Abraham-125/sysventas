const express = require("express");
const router = express.Router();
const db = require("../db");
const bcrypt = require("bcrypt");

router.post("/crear", async (req, res) => {
  const { nombre, apellido, email, password } = req.body;

  if (!nombre || !apellido || !email || !password) {
    return res.status(400).json({ error: "Faltan campos" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql =
      "INSERT INTO usuario (nombre, apellido, email, password, rol) VALUES (?, ?, ?, ?, 'cajero')";

    db.query(sql, [nombre, apellido, email, hashedPassword], (err, result) => {
      if (err) {
        console.error("Error al insertar:", err);
        return res.status(500).json({ error: "Error del servidor" });
      }

      res
        .status(201)
        .json({ mensaje: "Usuario creado con éxito", id: result.insertId });
    });
  } catch (error) {
    console.error("Error en el hash:", error);
    res.status(500).json({ error: "Fallo al procesar password" });
  }
});

module.exports = router;
