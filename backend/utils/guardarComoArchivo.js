const fs = require("fs");
const path = require("path");

function guardarComoArchivo(contenido, carpeta, idBoleta) {
  const dir = path.join(__dirname, "..", "impresiones", carpeta);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const nombreArchivo = `boleta_${idBoleta}_${Date.now()}.txt`;
  const rutaCompleta = path.join(dir, nombreArchivo);

  fs.writeFileSync(rutaCompleta, contenido, "utf8");
  console.log(`📝 Guardado archivo en ${rutaCompleta}`);
}

module.exports = guardarComoArchivo;
