const express = require("express");
const router = express.Router();
const verificarToken = require("../middleware/auth"); // tu middleware JWT

router.get("/", verificarToken, (req, res) => {
  res.json({ mensaje: "Ruta protegida accedida por", usuario: req.usuario });
});

module.exports = router;
