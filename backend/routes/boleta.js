const express = require("express");
const router = express.Router();
const db = require("../db");

// Crear nueva boleta
router.post("/", (req, res) => {
  console.log("✅ Endpoint /api/boleta alcanzado");
  const { carrito, medioPago, tipo_retiro, comentario, idUsuario, sucursal } =
    req.body;

  if (!carrito || carrito.length === 0) {
    return res.status(400).json({ error: "Carrito vacío" });
  }

  const comentarioFinal = comentario?.trim() || null;

  // Calcula total tomando en cuenta la cantidad
  const total = carrito.reduce(
    (sum, p) => sum + p.precio * (p.cantidad || 1),
    0
  );

  const insertBoletaSql = `
    INSERT INTO boleta (fecha, hora, tipo_pago, tipo_retiro, total, comentario, id_usuario, sucursal)
    VALUES (CURDATE(), CURTIME(), ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    insertBoletaSql,
    [medioPago, tipo_retiro, total, comentarioFinal, idUsuario, sucursal],
    (err, result) => {
      if (err) {
        console.error("Error insertando boleta:", err);
        return res.status(500).json({ error: "Error al guardar boleta" });
      }

      const boletaId = result.insertId;

      // Inserta detalles con cantidad
      const values = carrito.map((producto) => [
        boletaId,
        producto.id,
        producto.cantidad || 1,
      ]);

      const insertDetalleSql = `
        INSERT INTO detalle_boleta (id_boleta, id_producto, cantidad)
        VALUES ?
      `;

      db.query(insertDetalleSql, [values], (err2) => {
        if (err2) {
          console.error("Error insertando detalle:", err2);
          return res
            .status(500)
            .json({ error: "Error al guardar productos de boleta" });
        }

        res.status(201).json({ success: true, id_boleta: boletaId });
      });
    }
  );
});

module.exports = router;
