const express = require("express");
const router = express.Router();
const db = require("../db"); // tu conexión MySQL

router.get("/", (req, res) => {
  const categoriaRaw = req.query.categoria;
  if (!categoriaRaw) {
    return res.status(400).json({ error: "Falta parámetro 'categoria'" });
  }

  const categoria =
    categoriaRaw.charAt(0).toUpperCase() + categoriaRaw.slice(1).toLowerCase();

  const categorias = {
    Sushi: 1,
    Sandwich: 2,
    Casera: 3,
  };

  if (!categorias[categoria]) {
    return res.status(400).json({ error: "Categoría no válida" });
  }

  const id_categoria = categorias[categoria];

  const sql = `
    SELECT id, nombre, precio, id_categoria, sub_categoria, cocina
    FROM producto
    WHERE id_categoria = ?
  `;

  db.query(sql, [id_categoria], (err, results) => {
    if (err) {
      console.error("Error consultando productos:", err);
      return res.status(500).json({ error: "Error al obtener productos" });
    }

    // Agrupar productos por sub_categoria
    const menuFormateado = results.reduce((acc, producto) => {
      const sub = producto.sub_categoria || "General";
      if (!acc[sub]) acc[sub] = [];
      acc[sub].push(producto);
      return acc;
    }, {});

    res.json(menuFormateado);
  });
});

module.exports = router;
