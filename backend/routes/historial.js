const express = require("express");
const router = express.Router();
const db = require("../db");

// 🧠 Endpoint con filtros: id, sucursal, rango (Hoy, Semana)
router.get("/", (req, res) => {
  const { id, sucursal, rango } = req.query;

  let sql = `
    SELECT 
      b.id AS id_boleta,
      b.fecha,
      b.hora,
      b.tipo_pago,
      b.tipo_retiro,
      b.total,
      b.comentario,
      b.sucursal,
      u.nombre AS vendedor,
      u.apellido AS apellido,
      GROUP_CONCAT(p.nombre SEPARATOR '||') AS productos_nombres,
      GROUP_CONCAT(p.precio SEPARATOR '||') AS productos_precios
    FROM boleta b
    JOIN usuario u ON b.id_usuario = u.id
    LEFT JOIN detalle_boleta db ON db.id_boleta = b.id
    LEFT JOIN producto p ON db.id_producto = p.id
    WHERE 1 = 1
  `;

  const params = [];

  // 🔍 Filtro por ID
  if (id) {
    sql += " AND b.id = ?";
    params.push(id);
  }

  // 🏢 Filtro por sucursal
  if (sucursal && sucursal !== "Todas") {
    sql += " AND b.sucursal = ?";
    params.push(sucursal);
  }

  // 📅 Filtro por fecha
  if (rango === "Hoy") {
    sql += " AND b.fecha = CURDATE()";
  } else if (rango === "Semana") {
    sql += " AND b.fecha >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)";
  }

  sql += `
    GROUP BY b.id
    ORDER BY b.fecha DESC, b.hora DESC
  `;

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error("Error al obtener historial:", err);
      return res.status(500).json({ error: "Error al obtener historial" });
    }

    const ventas = results.map((row) => {
      const nombres = row.productos_nombres
        ? row.productos_nombres.split("||")
        : [];
      const precios = row.productos_precios
        ? row.productos_precios.split("||")
        : [];

      return {
        id_boleta: row.id_boleta, // ✅ Changed from id to id_boleta
        fecha: row.fecha,
        hora: row.hora,
        tipo: row.tipo_retiro,
        metodoPago: row.tipo_pago,
        total: parseFloat(row.total),
        sucursal: row.sucursal,
        vendedor: `${row.vendedor} ${row.apellido}`,
        comentario: row.comentario,
        productos: nombres.map((nombre, i) => ({
          nombre,
          precio: parseFloat(precios[i]),
        })),
      };
    });

    console.log("Historial API response:", ventas); // Debug log
    res.json(ventas);
  });
});

module.exports = router;
