// backend/enviarAImpresora.js
const net = require("net");

function enviarAImpresora(puerto, contenido) {
  return new Promise((resolve, reject) => {
    const client = new net.Socket();
    client.connect(puerto, "127.0.0.1", () => {
      client.write(contenido);
      client.end();
      resolve();
    });

    client.on("error", (err) => {
      console.error(
        `❌ Error al enviar a impresora (puerto ${puerto}):`,
        err.message
      );
      reject(err);
    });
  });
}

module.exports = enviarAImpresora;
