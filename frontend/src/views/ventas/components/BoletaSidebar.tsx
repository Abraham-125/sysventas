import { useEffect, useState, useRef } from "react";
import type { Producto } from "../../../types";
import "./BoletaSidebar.css";
import { Dropdown } from "bootstrap";
import ModalConfirmacion from "./modals/ModalConfirmacion";
import ModalValidacion from "./modals/ModalValidacion";
import ModalError from "./modals/ModalError";

type Props = {
  carrito: Producto[];
  onCerrarVenta: (datos: {
    comentario: string;
    medioPago: string;
    tipoEntrega: string;
  }) => void;
  onEliminarProducto: (producto: Producto) => void;
  darkMode: boolean;
};

const BoletaSidebar = ({
  carrito,
  onCerrarVenta,
  onEliminarProducto,
  darkMode,
}: Props) => {
  const [montoEfectivo, setMontoEfectivo] = useState("");
  const [medioPago, setMedioPago] = useState("Debito");
  const [tipoEntrega, setTipoEntrega] = useState("local");
  const [validacionVisible, setValidacionVisible] = useState(false);
  const [mensajeValidacion, setMensajeValidacion] = useState("");
  const [mensajeErrorVisible, setMensajeErrorVisible] = useState(false);
  const [mensajeError, setMensajeError] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [modalShowClass, setModalShowClass] = useState(false);
  const [comentario, setComentario] = useState("");
  const [validacionShowClass, setValidacionShowClass] = useState(false);
  const [showEfectivoInput, setShowEfectivoInput] = useState(false);
  const medioPagoRef = useRef<HTMLDivElement>(null);
  const tipoEntregaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (validacionVisible) {
      setTimeout(() => {
        setValidacionShowClass(true);
      }, 10);
    } else {
      setValidacionShowClass(false);
    }
  }, [validacionVisible]);

  useEffect(() => {
    if (medioPagoRef.current) {
      const btnMedioPago = medioPagoRef.current.querySelector(
        '[data-bs-toggle="dropdown"]'
      );
      if (btnMedioPago) new Dropdown(btnMedioPago);
    }
    if (tipoEntregaRef.current) {
      const btnTipoEntrega = tipoEntregaRef.current.querySelector(
        '[data-bs-toggle="dropdown"]'
      );
      if (btnTipoEntrega) new Dropdown(btnTipoEntrega);
    }
  }, []);

  const agruparProductos = (productos: Producto[]) => {
    const agrupados: Record<
      string,
      { nombre: string; cantidad: number; precio: number }
    > = {};

    productos.forEach((producto) => {
      if (agrupados[producto.nombre]) {
        agrupados[producto.nombre].cantidad += 1;
      } else {
        agrupados[producto.nombre] = {
          nombre: producto.nombre,
          cantidad: 1,
          precio: producto.precio,
        };
      }
    });

    return Object.values(agrupados);
  };

  const token = localStorage.getItem("token");

  function parseJwt(token: string) {
    try {
      const base64Payload = token.split(".")[1];
      const payload = atob(base64Payload);
      return JSON.parse(payload);
    } catch (e) {
      console.error("Error decodificando token:", e);
      return null;
    }
  }

  const capitalize = (str: string) =>
    str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

  const payload = token ? parseJwt(token) : null;
  const userId = payload?.id;
  const nombre = payload?.nombre ?? "";
  const apellido = payload?.apellido ?? "";
  const cajero = `${capitalize(nombre)} ${capitalize(apellido)}`;

  const total = carrito.reduce((sum, item) => sum + Number(item.precio), 0);
  const neto = total * 0.81;
  const iva = total * 0.19;
  const vuelto = montoEfectivo ? Number(montoEfectivo) - total : 0;

  const handleCerrarVentaClick = () => {
    if (carrito.length === 0) {
      setMensajeValidacion("No puedes cerrar una venta sin productos.");
      setValidacionVisible(true);
      return;
    }

    if (
      medioPago === "Seleccionar medio de pago" ||
      tipoEntrega === "Seleccionar tipo de entrega"
    ) {
      setMensajeValidacion(
        "Por favor, seleccione medio de pago y tipo de entrega."
      );
      setValidacionVisible(true);
      return;
    }

    const sucursal = localStorage.getItem("sucursal");
    if (!sucursal) {
      setMensajeValidacion(
        "Por favor, seleccione una sucursal antes de cerrar la venta."
      );
      setValidacionVisible(true);
      return;
    }

    if (medioPago === "Efectivo") {
      setShowEfectivoInput(true);
    } else {
      setModalVisible(true);
      setTimeout(() => setModalShowClass(true), 10);
    }
  };

  const handleEfectivoConfirmado = async () => {
    const monto = Number(montoEfectivo);
    if (isNaN(monto) || monto < total) {
      setMensajeValidacion("El monto recibido no es suficiente.");
      setValidacionVisible(true);
      return;
    }

    const sucursal = localStorage.getItem("sucursal");
    if (!sucursal) {
      setMensajeValidacion(
        "Por favor, seleccione una sucursal antes de cerrar la venta."
      );
      setValidacionVisible(true);
      return;
    }

    try {
      const res = await fetch("http://localhost:3001/api/boleta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carrito: carrito.map((p) => ({
            id: p.id,
            nombre: p.nombre,
            precio: p.precio,
            cantidad: p.cantidad ?? 1,
            cocina: p.cocina ?? "",
          })),
          medioPago,
          tipo_retiro: tipoEntrega,
          comentario,
          idUsuario: userId,
          sucursal,
        }),
      });

      if (!res.ok) throw new Error("Error al guardar la boleta");

      const data = await res.json();
      const idBoleta = data.id_boleta;

      await fetch("http://localhost:3001/api/imprimir-boleta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carrito: carrito.map((p) => ({
            id: p.id,
            nombre: p.nombre,
            precio: p.precio,
            cantidad: p.cantidad ?? 1,
            cocina: p.cocina ?? "",
          })),
          medioPago,
          tipoEntrega,
          comentario,
          cajero,
          idBoleta,
          montoRecibido: monto,
          vuelto,
          sucursal,
        }),
      });

      onCerrarVenta({ comentario, medioPago, tipoEntrega });
      setComentario("");
      setMedioPago("Debito");
      setTipoEntrega("local");
      setMontoEfectivo("");
      setShowEfectivoInput(false);
      window.location.reload();
    } catch (error) {
      console.error("Error al cerrar venta con efectivo:", error);
      setMensajeError(
        "Ocurrió un error al cerrar la venta. Intente nuevamente."
      );
      setMensajeErrorVisible(true);
    }
  };

  const handleModalOk = async () => {
    setModalShowClass(false);

    setTimeout(async () => {
      setModalVisible(false);

      const sucursal = localStorage.getItem("sucursal");
      if (!sucursal) {
        setMensajeValidacion(
          "Por favor, seleccione una sucursal antes de cerrar la venta."
        );
        setValidacionVisible(true);
        return;
      }

      try {
        const res = await fetch("http://localhost:3001/api/boleta", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            carrito: carrito.map((p) => ({
              id: p.id,
              nombre: p.nombre,
              precio: p.precio,
              cantidad: p.cantidad ?? 1,
              cocina: p.cocina ?? "",
            })),
            medioPago,
            tipo_retiro: tipoEntrega,
            comentario,
            idUsuario: userId,
            sucursal,
          }),
        });

        if (!res.ok) throw new Error("Error al guardar la boleta");

        const data = await res.json();
        const idBoleta = data.id_boleta;

        await fetch("http://localhost:3001/api/imprimir-boleta", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            carrito: carrito.map((p) => ({
              id: p.id,
              nombre: p.nombre,
              precio: p.precio,
              cantidad: p.cantidad ?? 1,
              cocina: p.cocina ?? "",
            })),
            medioPago,
            tipoEntrega,
            comentario,
            cajero,
            idBoleta,
            sucursal,
          }),
        });

        onCerrarVenta({ comentario, medioPago, tipoEntrega });
        setComentario("");
        setMedioPago("Debito");
        setTipoEntrega("local");
        window.location.reload();
      } catch (error) {
        console.error("Error al cerrar venta:", error);
        setMensajeError(
          "Ocurrió un error al cerrar la venta. Por favor, intenta nuevamente."
        );
        setMensajeErrorVisible(true);
      }
    }, 300);
  };

  useEffect(() => {
    const sidebar = document.getElementById("sidebarBoleta");
    const handleHidden = () => {
      setComentario("");
      setShowEfectivoInput(false);
    };

    sidebar?.addEventListener("hidden.bs.offcanvas", handleHidden);
    return () => {
      sidebar?.removeEventListener("hidden.bs.offcanvas", handleHidden);
    };
  }, []);

  return (
    <>
      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="sidebarBoleta"
        data-bs-backdrop="static"
        data-bs-keyboard="false"
      >
        <div className="offcanvas-body d-flex flex-column">
          <button
            type="button"
            data-bs-dismiss="offcanvas"
            className="btn btn-danger align-self-end btn-cerrar"
          >
            Cerrar
          </button>

          <div className="row boleta-contenedor">
            <div
              className={`row boleta-encabezado ${darkMode ? "dark-mode" : ""}`}
            ></div>

            <div
              className={`row boleta-productos ${darkMode ? "dark-mode" : ""}`}
            >
              {carrito.length === 0 ? (
                <p>No hay productos en la boleta</p>
              ) : (
                <ul
                  className="list-group"
                  style={{ padding: "0", borderRadius: "0" }}
                >
                  {agruparProductos(carrito).map((item, index) => (
                    <li
                      className={`list-group-item d-flex justify-content-between boleta-item ${
                        index % 2 === 0
                          ? `boleta-item-par ${darkMode ? "dark-mode" : ""}`
                          : `boleta-item-impar ${darkMode ? "dark-mode" : ""}`
                      }`}
                      key={index}
                    >
                      <span>
                        {item.nombre}
                        {item.cantidad > 1 && ` x${item.cantidad}`}
                      </span>

                      <div className="d-flex align-items-center gap-2">
                        <span>
                          {new Intl.NumberFormat("es-CL", {
                            style: "currency",
                            currency: "CLP",
                          }).format(item.precio * item.cantidad)}
                        </span>
                        <button
                          className="btn btn-sm btn-danger btn-eliminar p-1"
                          onClick={() =>
                            onEliminarProducto({
                              nombre: item.nombre,
                              precio: item.precio,
                              id: 0,
                            })
                          }
                          title="Eliminar una unidad"
                        >
                          X
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="row d-flex align-items-center justify-content-between boleta-total">
              <div className="boleta-total-contenido">
                <h4>NETO</h4>
                <h3>
                  {new Intl.NumberFormat("es-CL", {
                    style: "currency",
                    currency: "CLP",
                  }).format(neto)}
                </h3>
              </div>

              <div className="boleta-total-contenido">
                <h4>IVA (19%)</h4>
                <h3>
                  {new Intl.NumberFormat("es-CL", {
                    style: "currency",
                    currency: "CLP",
                  }).format(iva)}
                </h3>
              </div>

              <div className="boleta-total-contenido">
                <h4>TOTAL</h4>
                <h3>
                  {new Intl.NumberFormat("es-CL", {
                    style: "currency",
                    currency: "CLP",
                  }).format(total)}
                </h3>
              </div>
            </div>
          </div>

          <div className="row boleta-comentario mb-1">
            <label htmlFor="comentario">Comentario</label>
            <textarea
              id="comentario"
              className={`form-control ${darkMode ? "dark-mode" : ""}`}
              rows={2}
              placeholder="Ej: no agregar cebolla"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              maxLength={255}
            />
          </div>

          <div className="row boleta-opciones">
            <div className="row mb-1">
              <label htmlFor="tipoEntrega">Seleccionar tipo de entrega</label>
              <select
                id="tipoEntrega"
                className={`form-select ${darkMode ? "dark-mode" : ""}`}
                value={tipoEntrega}
                onChange={(e) => setTipoEntrega(e.target.value)}
              >
                <option value="local">Retiro en local</option>
                <option value="envio">Delivery</option>
              </select>
            </div>

            {showEfectivoInput ? (
              <div className="row mb-1">
                <label htmlFor="montoEfectivo">Monto recibido</label>
                <input
                  id="montoEfectivo"
                  type="number"
                  className={`form-control ${darkMode ? "dark-mode" : ""}`}
                  value={montoEfectivo}
                  onChange={(e) => setMontoEfectivo(e.target.value)}
                  placeholder="Ingrese monto en CLP"
                  min="0"
                />
                <div className="mt-2">
                  <h5>
                    Vuelto:{" "}
                    {new Intl.NumberFormat("es-CL", {
                      style: "currency",
                      currency: "CLP",
                    }).format(vuelto)}
                  </h5>
                </div>
                <div className="row mt-2">
                  <div className="col-6">
                    <button
                      className="btn btn-secondary w-100"
                      onClick={() => {
                        setShowEfectivoInput(false);
                        setMontoEfectivo("");
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                  <div className="col-6">
                    <button
                      className="btn btn-success w-100"
                      onClick={handleEfectivoConfirmado}
                    >
                      Cerrar venta
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="row mb-1">
                  <label htmlFor="medioPago">Seleccionar medio de pago</label>
                  <select
                    id="medioPago"
                    className={`form-select ${darkMode ? "dark-mode" : ""}`}
                    value={medioPago}
                    onChange={(e) => setMedioPago(e.target.value)}
                  >
                    <option value="Débito">Débito</option>
                    <option value="Efectivo">Efectivo</option>
                    <option value="Crédito">Crédito</option>
                    <option value="Transferencia">Transferencia</option>
                  </select>
                </div>

                <div className="row boleta-cerrar">
                  <button
                    className="btn btn-success w-100"
                    onClick={handleCerrarVentaClick}
                  >
                    {medioPago === "Efectivo"
                      ? "Ingresar efectivo"
                      : "Cerrar venta"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <ModalConfirmacion
        visible={modalVisible}
        showClass={modalShowClass}
        onConfirmar={handleModalOk}
      />

      <ModalValidacion
        visible={validacionVisible}
        showClass={validacionShowClass}
        mensaje={mensajeValidacion}
        onCerrar={() => {
          setValidacionShowClass(false);
          setTimeout(() => setValidacionVisible(false), 300);
        }}
      />

      <ModalError
        visible={mensajeErrorVisible}
        mensaje={mensajeError}
        onCerrar={() => setMensajeErrorVisible(false)}
      />
    </>
  );
};

export default BoletaSidebar;
