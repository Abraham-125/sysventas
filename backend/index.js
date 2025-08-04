const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = 3001;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Importación de rutas
const authRoutes = require("./routes/auth");
const cajerosRoutes = require("./routes/CrearCajero");
const historialRoutes = require("./routes/historial");
const boletaRoutes = require("./routes/boleta");
const productosRoutes = require("./routes/productos");
const ventasRoutes = require("./routes/ventas");
const rutaPrivada = require("./routes/privada");
const imprimirBoletaRoutes = require("./routes/imprimirBoleta");
const probarImpresoraRoutes = require("./routes/probar-impresora");

// Uso de rutas
app.use("/api/auth", authRoutes);
app.use("/api/cajeros", cajerosRoutes);
app.use("/api/historial", historialRoutes);
app.use("/api/boleta", boletaRoutes);
app.use("/api/productos", productosRoutes);
app.use("/api/ventas", ventasRoutes);
app.use("/api/privada", rutaPrivada);
app.use("/api/imprimir-boleta", imprimirBoletaRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/probar-impresora", probarImpresoraRoutes);

// Ruta base
app.get("/", (req, res) => {
  res.send("API de SysVentas funcionando 🚀");
});

// Inicio del servidor
app.listen(PORT, () => {
  console.log(`Backend corriendo en http://localhost:${PORT}`);
});
