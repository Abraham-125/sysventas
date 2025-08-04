import { useState, useEffect, useRef } from "react";
import "./Ventas.css";
import Navbar from "./components/Navbar";
import Menu from "./components/Menu";
import BoletaSidebar from "./components/BoletaSidebar";
import BotonHistorial from "./components/BotonHistorial";
import HistorialSidebar from "./components/HistorialSidebar";
import Offcanvas from "bootstrap/js/dist/offcanvas";
import Modal from "bootstrap/js/dist/modal";
import ToastManager, { type ToastHandle } from "./components/ToastManager";
import { motion, AnimatePresence } from "framer-motion";
import type { Producto, VentaResumida } from "../../types";
import BotonBoleta from "./components/BotonBoleta";
import BotonModoOscuro from "../shared/BotonModoOscuro";

/* --- constantes de negocio --- */
const CATEGORIAS = ["Sushi", "Sandwich", "Casera"] as const;
const SUCURSALES = ["Peñalolén", "San Diego"] as const;
type Categoria = (typeof CATEGORIAS)[number];
type Sucursal = (typeof SUCURSALES)[number];

const API_URL = "http://localhost:3001/api/productos";

type MenuData = {
  [subCategoria: string]: Producto[];
};

type SubCategoria = string;

function Ventas() {
  /* ---------- estados ---------- */
  const [categoria, setCategoria] = useState<Categoria>("Sushi");
  const [subCategoria, setSubCategoria] = useState<SubCategoria>("");
  const [menu, setMenu] = useState<MenuData>({});
  const [carrito, setCarrito] = useState<Producto[]>([]);
  const [historial, setHistorial] = useState<VentaResumida[]>([]);
  const [sucursal, setSucursal] = useState<Sucursal | "">("");
  const [sucursalTemporal, setSucursalTemporal] = useState<Sucursal | "">("");
  const [showModal, setShowModal] = useState(false);

  /* ---------- refs ---------- */
  const carritoRef = useRef<HTMLDivElement | null>(null);
  const toastRef = useRef<ToastHandle>(null);
  const modalRef = useRef<Modal | null>(null);

  /* ---------- efectos ---------- */
  // Inicializar el modal de Bootstrap
  useEffect(() => {
    const modalElement = document.getElementById("sucursalModal");
    if (modalElement) {
      modalRef.current = new Modal(modalElement, {
        backdrop: "static",
        keyboard: false,
      });
      console.log("Modal inicializado correctamente");
    } else {
      console.error("Error: Elemento del modal no encontrado en el DOM");
    }
    return () => {
      if (modalRef.current) {
        modalRef.current.dispose();
        console.log("Modal destruido al desmontar");
      }
    };
  }, []);

  // Mostrar el modal al iniciar sesión
  useEffect(() => {
    const sesionIniciada = localStorage.getItem("sesionIniciada");
    const usuario = JSON.parse(localStorage.getItem("usuario") ?? "{}");
    console.log(
      "Ventas: sesionIniciada:",
      sesionIniciada,
      "usuario:",
      usuario,
      "sucursal:",
      localStorage.getItem("sucursal")
    );
    if (sesionIniciada === "true") {
      setShowModal(true);
      setSucursal(""); // Asegurar que sucursal esté vacía al iniciar
      localStorage.removeItem("sucursal"); // Limpiar sucursal previa
      setTimeout(() => {
        if (modalRef.current) {
          modalRef.current.show();
          console.log("Ventas: Modal mostrado al iniciar sesión");
        } else {
          console.error("Ventas: Error: modalRef no está inicializado");
        }
      }, 0);
    }
  }, []);

  // Carga menú cuando cambia categoría
  useEffect(() => {
    fetch(`${API_URL}?categoria=${categoria}`)
      .then((r) => {
        if (!r.ok) throw new Error("Error cargando productos");
        return r.json();
      })
      .then((data: MenuData) => {
        setMenu(data);
        setSubCategoria(Object.keys(data)[0] ?? "");
      })
      .catch((error) => {
        console.error(error);
        setMenu({});
        setSubCategoria("");
      });
  }, [categoria]);

  // Modo oscuro
  const [darkMode, setDarkMode] = useState(() => {
    const valorGuardado = localStorage.getItem("modoOscuro");
    return valorGuardado === "true";
  });

  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
    localStorage.setItem("modoOscuro", String(darkMode));
  }, [darkMode]);

  /* ---------- handlers ---------- */
  const agregarAlCarrito = (item: Producto) => {
    setCarrito((prev) => [...prev, item]);
    toastRef.current?.addToast("Se ha agregado a la boleta");
  };

  const handleEliminarProducto = (producto: Producto) => {
    setCarrito((prev) => {
      const index = prev.findIndex((p) => p.nombre === producto.nombre);
      if (index !== -1) {
        const copia = [...prev];
        copia.splice(index, 1);
        return copia;
      }
      return prev;
    });
  };

  const cerrarVenta = ({
    comentario,
    medioPago,
    tipoEntrega,
  }: {
    comentario: string;
    medioPago: string;
    tipoEntrega: string;
  }) => {
    const total = carrito.reduce((sum, p) => sum + p.precio, 0);
    if (!total) return;

    if (!sucursal) {
      toastRef.current?.addToast(
        "Por favor, selecciona una sucursal antes de cerrar la venta"
      );
      return;
    }

    const nuevaVenta: VentaResumida = {
      id_boleta: Date.now(),
      hora: new Date().toLocaleTimeString("es-CL", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      fecha: new Date().toLocaleDateString("es-CL"),
      vendedor: "Abraham",
      total,
      tipo: tipoEntrega,
      metodoPago: medioPago,
      productos: carrito,
      comentario: comentario,
      sucursal: sucursal ?? "Sucursal desconocida",
    };
    setHistorial((prev) => [nuevaVenta, ...prev]);
    setCarrito([]);
  };

  const abrirHistorial = () => {
    const el = document.getElementById("sidebarHistorial");
    if (el) new Offcanvas(el).show();
  };

  // Handler para actualizar sucursal temporal
  const handleCambiarSucursalTemporal = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setSucursalTemporal(e.target.value as Sucursal);
  };

  // Handler para confirmar sucursal
  const handleConfirmarSucursal = () => {
    if (sucursalTemporal && SUCURSALES.includes(sucursalTemporal)) {
      setSucursal(sucursalTemporal);
      localStorage.setItem("sucursal", sucursalTemporal);
      localStorage.setItem("sesionIniciada", "false"); // Desactivar bandera para no mostrar modal en recargas
      setShowModal(false);
      modalRef.current?.hide();
      window.dispatchEvent(new Event("sucursalChange"));
      console.log("Ventas: Sucursal confirmada:", sucursalTemporal);
    }
    // Si sucursalTemporal no es válida, no hacer nada (modal permanece abierto)
  };

  /* ---------- render ---------- */
  return (
    <>
      <Navbar
        categoriaActual={categoria}
        onCambiarCategoria={(cat) => setCategoria(cat as Categoria)}
        onAbrirBoleta={() => carritoRef.current?.classList.add("show")}
      />

      <div className="container-fluid">
        <div className="row">
          <div className="col-2"></div>
          <div className="col-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={categoria}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15, ease: "linear" }}
                style={{ width: "100%" }}
              >
                <Menu
                  menu={menu}
                  titulo={categoria}
                  subCategoria={subCategoria}
                  setSubCategoria={setSubCategoria}
                  agregarAlCarrito={agregarAlCarrito}
                />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="col-2"></div>
        </div>

        {/* Botón modo oscuro */}
        <BotonModoOscuro darkMode={darkMode} setDarkMode={setDarkMode} />

        {/* Logo flotante */}
        <img
          className="logo-flotante"
          src="../src/assets/img/logo_1.webp"
          alt="Logo"
        />

        {/* Botón pestaña Historial */}
        <BotonHistorial onClick={abrirHistorial} />
        <BotonBoleta />

        {/* Sidebar Historial */}
        <HistorialSidebar darkMode={darkMode} />

        {/* Sidebar Carrito */}
        <BoletaSidebar
          carrito={carrito}
          onCerrarVenta={cerrarVenta}
          onEliminarProducto={handleEliminarProducto}
          darkMode={darkMode}
        />

        {/* Toast Manager */}
        <ToastManager ref={toastRef} />

        {/* Modal de selección de sucursal */}
        <div
          className="modal fade"
          id="sucursalModal"
          tabIndex={-1}
          aria-labelledby="sucursalModalLabel"
          aria-hidden="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title" id="sucursalModalLabel">
                  Seleccionar Sucursal
                </h5>
              </div>
              <div className="modal-body">
                <label htmlFor="sucursalSelect" className="form-label">
                  Por favor, selecciona una sucursal:
                </label>
                <select
                  id="sucursalSelect"
                  className="form-select"
                  value={sucursalTemporal}
                  onChange={handleCambiarSucursalTemporal}
                >
                  <option value="" disabled>
                    Selecciona una sucursal
                  </option>
                  {SUCURSALES.map((suc) => (
                    <option key={suc} value={suc}>
                      {suc}
                    </option>
                  ))}
                </select>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleConfirmarSucursal}
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        className={`fixed-bottom text-center py-2 creador ${
          darkMode ? "dark-mode" : ""
        }`}
      >
        Creado por TeHagoLawebChile.com
      </div>
    </>
  );
}

export default Ventas;
