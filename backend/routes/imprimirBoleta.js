const express = require("express");
const router = express.Router();

const guardarComoArchivo = require("../utils/guardarComoArchivo");

router.post("/", (req, res) => {
  console.log("📠 Recibida solicitud de impresión");

  const {
    carrito,
    comentario,
    medioPago,
    tipoEntrega,
    idBoleta,
    montoRecibido,
    vuelto,
    sucursal,
  } = req.body;
  console.log("🛒 Carrito recibido:");
  console.log(JSON.stringify(carrito, null, 2));
  const cajero = req.body.cajero || "No identificado";
  const sucursalNombre = sucursal || "No especificada";

  const ahora = new Date();
  const fecha = ahora.toLocaleDateString("es-CL");
  const hora = ahora.toLocaleTimeString("es-CL", { hour12: false });

  // Agrupar productos por nombre + id para la boleta de caja
  const agrupados = {};
  carrito.forEach((producto) => {
    const clave = `${producto.id}-${producto.nombre}`;
    if (agrupados[clave]) {
      agrupados[clave].cantidad += 1;
    } else {
      agrupados[clave] = {
        id: producto.id,
        nombre: producto.nombre,
        cantidad: 1,
        precio: producto.precio,
      };
    }
  });

  const total = carrito.reduce((sum, p) => sum + Number(p.precio), 0);
  const totalIVA = total.toLocaleString("es-CL");
  const neto = (total * 0.81).toLocaleString("es-CL");
  const iva = (total * 0.19).toLocaleString("es-CL");

  // Función para capitalizar la primera letra
  const capitalizar = (texto = "") =>
    texto.charAt(0).toUpperCase() + texto.slice(1);

  // Generar boleta de caja
  let contenido = "";
  contenido += `                  WWW.YAKERO.CL\n`;
  contenido += `                 +56 2 2880 4544\n`;
  contenido += `       instagram.com/yakerosushi_delivery\n`;
  contenido += `------------------------------------------------\n`;
  contenido += `Comprobante ID: ${idBoleta || "N/D"}\n`;
  contenido += `Fecha: ${fecha}            Hora: ${hora}\n`;
  contenido += `Cajero: ${cajero}\n`;
  contenido += `Sucursal: ${sucursalNombre}\n`;
  contenido += `------------------------------------------------\n`;
  contenido += `Producto                   Cant    Total\n`;
  contenido += `------------------------------------------------\n`;

  Object.values(agrupados).forEach((p) => {
    let nombreFormateado = capitalizar(p.nombre);
    if (nombreFormateado.length > 24) {
      nombreFormateado = nombreFormateado.slice(0, 21) + "...";
    }
    const idNombre = nombreFormateado.padEnd(24);
    const cantidad = `x${p.cantidad}`.padStart(6);
    const precioTotal = `$${(p.precio * p.cantidad).toLocaleString(
      "es-CL"
    )}`.padStart(10);

    contenido += `${idNombre}${cantidad}${precioTotal}\n`;
  });

  contenido += `------------------------------------------------\n`;
  contenido += `              NETO      : $${neto}\n`;
  contenido += `              IVA (19%) : $${iva}\n`;
  contenido += `              TOTAL     : $${totalIVA}\n`;
  contenido += `------------------------------------------------\n`;

  // Agregar monto recibido y vuelto si el medio de pago es Efectivo
  if (
    medioPago === "Efectivo" &&
    montoRecibido !== undefined &&
    vuelto !== undefined
  ) {
    contenido += `              EFECTIVO  : $${Number(
      montoRecibido
    ).toLocaleString("es-CL")}\n`;
    contenido += `              VUELTO    : $${Number(vuelto).toLocaleString(
      "es-CL"
    )}\n`;
    contenido += `------------------------------------------------\n`;
  }

  contenido += `Pago: ${medioPago}\n`;
  contenido += `Entrega: ${tipoEntrega}\n`;
  if (comentario) {
    contenido += `------------------------------------------------\n`;
    contenido += `Nota: ${comentario}\n`;
  }
  contenido += `------------------------------------------------\n`;
  contenido += `     Este comprobante no es valido como boleta.\n`;
  contenido += `             Gracias por su compra!\n`;

  guardarComoArchivo(contenido, "caja", idBoleta);

  const normalizarCocina = (texto = "") =>
    texto
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  (async () => {
    // Agrupar productos por cocina
    const productosPorCocina = {};
    carrito.forEach((p) => {
      const cocina = normalizarCocina(p.cocina || "desconocida");
      if (!productosPorCocina[cocina]) {
        productosPorCocina[cocina] = [];
      }
      productosPorCocina[cocina].push(p);
    });

    const cocinasInvolucradas = Object.keys(productosPorCocina);
    const tieneSushiYSandwich =
      cocinasInvolucradas.includes("sushi") &&
      cocinasInvolucradas.includes("sandwich");

    for (const cocina of cocinasInvolucradas) {
      // Agrupar productos por nombre dentro de cada cocina
      const agrupados = {};
      productosPorCocina[cocina].forEach((p) => {
        const clave = `${p.id}-${p.nombre}`;
        if (agrupados[clave]) {
          agrupados[clave].cantidad += 1;
        } else {
          agrupados[clave] = {
            id: p.id,
            nombre: p.nombre,
            cantidad: 1,
          };
        }
      });

      // Determinar el ID de boleta para la cocina
      let idBoletaCocina = idBoleta;
      if (tieneSushiYSandwich) {
        if (cocina === "sushi") {
          idBoletaCocina = `${idBoleta} (1/2)`;
        } else if (cocina === "sandwich") {
          idBoletaCocina = `${idBoleta} (2/2)`;
        }
      }

      // Generar contenido para la cocina
      let cocinaContenido = `ORDEN COCINA - ${capitalizar(cocina)}\n`;
      cocinaContenido += `Boleta: ${idBoletaCocina}\n`;
      cocinaContenido += `Fecha: ${fecha}\n`;
      cocinaContenido += `Hora: ${hora}\n`;
      cocinaContenido += `Sucursal: ${sucursalNombre}\n`;
      if (comentario) {
        cocinaContenido += `Nota: ${comentario}\n`;
      }
      cocinaContenido += `------------------------------------------------\n`;
      cocinaContenido += `Productos:\n`;
      Object.values(agrupados).forEach((p) => {
        cocinaContenido += `• ${p.nombre} x${p.cantidad}\n`;
      });

      // Advertencia si hay otras cocinas
      const otrasCocinas = cocinasInvolucradas.filter((c) => c !== cocina);
      if (otrasCocinas.length > 0) {
        cocinaContenido += `\n⚠️ Esta orden también incluye productos de: ${otrasCocinas
          .map(capitalizar)
          .join(", ")}\n`;
      }

      try {
        await guardarComoArchivo(cocinaContenido, `cocina_${cocina}`, idBoleta);
        console.log(`✅ Impresión enviada a cocina de ${cocina}`);
      } catch (err) {
        console.error(`❌ Error al imprimir en cocina ${cocina}:`, err.message);
      }
    }
  })();

  res.json({ success: true });
});

module.exports = router;
