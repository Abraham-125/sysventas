// routes/probar-impresora.js
const express = require("express");
const net = require("net");
const router = express.Router();

router.post("/", (req, res) => {
  const { ip, puerto, tipo } = req.body;

  const client = new net.Socket();
  const mensaje = `🧪 Prueba de impresión desde el panel.\nImpresora: ${tipo}`;

  client.connect(Number(puerto), ip, () => {
    client.write(mensaje + "\n\n");
    client.end();
  });

  client.on("error", (err) => {
    console.error(`❌ Error al probar ${tipo}:`, err.message);
    res.status(500).json({ error: err.message });
  });

  client.on("close", () => {
    console.log(`✅ Prueba enviada a ${tipo}`);
    res.json({ success: true });
  });
});

module.exports = router;
