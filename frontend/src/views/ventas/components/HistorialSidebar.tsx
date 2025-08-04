import { useEffect, useRef, useState } from "react";
import type { VentaResumida } from "../../../types";
import ModalDetalleVenta from "./ModalDetalleVenta";
import "./HistorialSidebar.css";

const HistorialSidebar: React.FC<{ darkMode: boolean }> = ({ darkMode }) => {
  const [ventaSeleccionada, setVentaSeleccionada] =
    useState<VentaResumida | null>(null);
  const [historial, setHistorial] = useState<VentaResumida[]>([]);

  const [sucursalFiltro, setSucursalFiltro] = useState("Todas");
  const [rangoFecha, setRangoFecha] = useState("Hoy");
  const [idBusqueda, setIdBusqueda] = useState("");

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const historialInvertido = historial.slice().reverse();
  const idMasReciente =
    historialInvertido[historialInvertido.length - 1]?.id_boleta;

  useEffect(() => {
    const fetchHistorial = async () => {
      try {
        const queryParams = new URLSearchParams();

        if (sucursalFiltro !== "Todas")
          queryParams.append("sucursal", sucursalFiltro);
        if (rangoFecha) queryParams.append("rango", rangoFecha);
        if (idBusqueda) queryParams.append("id", idBusqueda);

        const response = await fetch(
          `http://localhost:3001/api/historial?${queryParams}`
        );
        const data = await response.json();
        setHistorial(data);
      } catch (error) {
        console.error("Error al obtener el historial:", error);
      }
    };

    fetchHistorial();
  }, [sucursalFiltro, rangoFecha, idBusqueda]);

  useEffect(() => {
    const sidebar = sidebarRef.current;

    const handleShown = () => {
      const container = scrollContainerRef.current;
      if (container) {
        container.scrollLeft = container.scrollWidth;
      }
    };

    if (sidebar) {
      sidebar.addEventListener("shown.bs.offcanvas", handleShown);
    }

    return () => {
      if (sidebar) {
        sidebar.removeEventListener("shown.bs.offcanvas", handleShown);
      }
    };
  }, []);

  return (
    <>
      <div
        ref={sidebarRef}
        className="offcanvas offcanvas-bottom historial-sidebar"
        tabIndex={-1}
        id="sidebarHistorial"
        aria-labelledby="sidebarHistorialLabel"
        style={{ height: "50vh" }}
      >
        <div className="offcanvas-header flex-wrap gap-3 align-items-center">
          <h5 id="sidebarHistorialLabel" className="mb-0 me-3">
            Historial de Ventas
          </h5>

          <select
            className="form-select form-select-sm w-auto"
            value={sucursalFiltro}
            onChange={(e) => setSucursalFiltro(e.target.value)}
          >
            <option value="Todas">Todas las sucursales</option>
            <option value="Peñalolén">Peñalolén</option>
            <option value="San Diego">San Diego</option>
          </select>

          <select
            className="form-select form-select-sm w-auto"
            value={rangoFecha}
            onChange={(e) => setRangoFecha(e.target.value)}
          >
            <option value="Hoy">Hoy</option>
            <option value="Semana">Semana</option>
          </select>

          <input
            type="number"
            className="form-control form-control-sm w-auto"
            placeholder="Buscar por ID"
            value={idBusqueda}
            onChange={(e) => setIdBusqueda(e.target.value)}
          />

          <button
            type="button"
            className="btn-close ms-auto"
            data-bs-dismiss="offcanvas"
            aria-label="Cerrar"
          />
        </div>

        <div className={`offcanvas-body ${darkMode ? "dark-mode" : ""}`}>
          {historial.length === 0 ? (
            <p>Aún no hay ventas registradas.</p>
          ) : (
            <div
              ref={scrollContainerRef}
              className="d-flex gap-3 overflow-x-auto pb-3 px-2"
              style={{
                scrollBehavior: "smooth",
                whiteSpace: "nowrap",
              }}
            >
              {historialInvertido.map((venta) => (
                <div
                  key={venta.id_boleta}
                  className={`card shadow-sm flex-shrink-0 position-relative ${
                    darkMode ? "dark-mode" : ""
                  }`}
                  role="button"
                  onFocus={() => setVentaSeleccionada(venta)}
                  onClick={() => setVentaSeleccionada(venta)}
                >
                  <div className="card-body d-flex flex-column justify-content-between">
                    <div>
                      <p>ID Boleta: {venta.id_boleta}</p>
                      <p>Hora: {venta.hora}</p>
                      <p>
                        Total:{" "}
                        {new Intl.NumberFormat("es-CL", {
                          style: "currency",
                          currency: "CLP",
                        }).format(venta.total)}
                      </p>
                      <p>Cantidad de productos: {venta.productos.length}</p>
                    </div>
                  </div>

                  {venta.id_boleta === idMasReciente && (
                    <span
                      className="badge bg-success position-absolute top-0 end-0 m-2"
                      style={{ fontSize: "0.75rem" }}
                    >
                      Más reciente
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {ventaSeleccionada && (
        <ModalDetalleVenta
          venta={ventaSeleccionada}
          onHide={() => setVentaSeleccionada(null)}
          darkMode={darkMode}
        />
      )}
    </>
  );
};

export default HistorialSidebar;
