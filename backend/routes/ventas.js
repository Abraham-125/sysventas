const express = require("express");
const router = express.Router();
const db = require("../db");
const verificarToken = require("../middleware/auth");

// ✅ Ventas por día (semana seleccionada)
router.get("/por-semana", verificarToken, (req, res) => {
  const semanaISO = req.query.semana; // formato: "2025-W31"
  if (!semanaISO || !/^20\d{2}-W\d{2}$/.test(semanaISO)) {
    return res.status(400).json({ error: "Semana inválida" });
  }

  const [anio, semana] = semanaISO.split("-W").map(Number);

  // Calcular lunes de la semana ISO
  function getMondayOfISOWeek(year, week) {
    const simple = new Date(year, 0, 1 + (week - 1) * 7);
    const dow = simple.getDay(); // 0 (domingo) a 6 (sábado)
    const monday = new Date(simple);
    monday.setDate(simple.getDate() - ((dow + 6) % 7));
    return monday;
  }

  const monday = getMondayOfISOWeek(anio, semana);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const fechaInicio = monday.toISOString().split("T")[0]; // '2025-07-28'
  const fechaFin = sunday.toISOString().split("T")[0]; // '2025-08-03'

  const sql = `
    SELECT DATE_FORMAT(fecha, '%Y-%m-%d') AS dia, SUM(total) AS total
    FROM boleta
    WHERE fecha BETWEEN ? AND ?
    GROUP BY DATE(fecha)
    ORDER BY dia ASC;
  `;

  db.query(sql, [fechaInicio, fechaFin], (err, results) => {
    if (err) {
      console.error("Error SQL:", err);
      return res
        .status(500)
        .json({ error: "Error al obtener ventas semanales" });
    }

    // Generar los 7 días desde lunes en formato YYYY-MM-DD
    const diasSemana = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d.toLocaleDateString("sv-SE"); // ← formato 'YYYY-MM-DD'
    });

    // Mapear resultados SQL a objeto { dia: total }
    const mapa = Object.fromEntries(results.map((r) => [r.dia, r.total]));

    // Construir respuesta completa con días faltantes en 0
    const respuesta = diasSemana.map((dia) => ({
      dia,
      total: mapa[dia] || 0,
    }));

    res.json(respuesta);
  });
});

// ✅ Ventas por categoría
router.get("/por-categoria", verificarToken, (req, res) => {
  const { desde, hasta } = req.query;

  if (!desde || !hasta) {
    return res.status(400).json({ error: "Faltan fechas desde/hasta" });
  }

  const sql = `
    SELECT c.nombre AS categoria, SUM(p.precio * db.cantidad) AS total
    FROM detalle_boleta db
    JOIN producto p ON db.id_producto = p.id
    JOIN categoria c ON p.id_categoria = c.id
    JOIN boleta b ON db.id_boleta = b.id
    WHERE b.fecha BETWEEN ? AND ?
    GROUP BY c.id
    ORDER BY total DESC;
  `;

  db.query(sql, [desde, hasta], (err, results) => {
    if (err) {
      console.error("Error SQL:", err);
      return res.status(500).json({ error: "Error al obtener categorías" });
    }
    res.json(results);
  });
});

// ✅ Ventas por cajero
router.get("/por-cajero", verificarToken, (req, res) => {
  const { desde, hasta } = req.query;

  if (!desde || !hasta) {
    return res.status(400).json({ error: "Faltan fechas desde/hasta" });
  }

  const sql = `
    SELECT u.nombre, SUM(b.total) AS total
    FROM boleta b
    JOIN usuario u ON b.id_usuario = u.id
    WHERE b.fecha BETWEEN ? AND ?
    GROUP BY u.id;
  `;

  db.query(sql, [desde, hasta], (err, results) => {
    if (err) {
      console.error("Error SQL:", err);
      return res
        .status(500)
        .json({ error: "Error al obtener ventas por cajero" });
    }
    res.json(results);
  });
});

module.exports = router;
