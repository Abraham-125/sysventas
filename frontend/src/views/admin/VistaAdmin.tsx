import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "bootstrap/dist/css/bootstrap.min.css";
import "./VistaAdmin.css";

import BarChart from "./charts/BarChart";
import PieChart from "./charts/PieChart";
import DonutChart from "./charts/DonutChart";

import Modal from "./components/Modal";
import FormCrearCajero from "./components/FormCrearCajero";
import VistaSelector from "./components/VistaSelector";

const VistaAdmin: React.FC = () => {
  const [darkMode, setDarkMode] = useState(() => {
    const valorGuardado = localStorage.getItem("modoOscuro");
    return valorGuardado === "true";
  });
  const [vista, setVista] = useState<string>("barra");

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
    localStorage.setItem("modoOscuro", String(darkMode));
  }, [darkMode]);

  const showModal = (mensaje: string) => {
    setModalMessage(mensaje);
    setModalVisible(true);
  };

  const closeModal = () => setModalVisible(false);

  const cerrarSesion = () => {
    console.log(
      "VistaAdmin: Cerrando sesión, estableciendo sesionIniciada=true"
    );
    localStorage.setItem("sesionIniciada", "true");
    localStorage.removeItem("sucursal");
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <>
      <img
        className="logo-flotante"
        src="../src/assets/img/logo_1.webp"
        alt="Logo"
      />
      <div className="container-fluid p-0">
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4">
          <div className="navbar-nav container-fluid">
            <div className="col-2 d-flex justify-content-start">
              <p className="navbar-brand">Admin Dashboard</p>
            </div>
            <div className="col-5 d-flex justify-content-between">
              <VistaSelector currentVista={vista} setVista={setVista} />
            </div>
            <div className="col-2 d-flex justify-content-end">
              <button
                className="btn btn-danger text-white"
                onClick={cerrarSesion}
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </nav>

        <h3 className="vista-titulo mb-4 text-center text-primary">
          {
            {
              barra: "Gráfico de Barras - Ventas por Día",
              torta: "Gráfico de Torta - Por Categoría",
              linea: "Gráfico de Línea - Semanal",
              dona: "Doughnut - Por Cajero",
              crear: "Crear Nuevo Cajero",
              impresoras: "Configuración de Impresoras",
            }[vista]
          }
        </h3>

        <AnimatePresence mode="wait">
          {vista !== "crear" && (
            <motion.div
              key={vista}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="contenedor-grafico"
            >
              {vista === "barra" && <BarChart token={token} />}
              {vista === "torta" && <PieChart token={token} />}
              {vista === "dona" && <DonutChart token={token} />}
            </motion.div>
          )}

          {vista === "crear" && (
            <motion.div
              key="crear"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="d-flex justify-content-center align-items-center"
            >
              <div className="formulario-crear-cajero">
                <FormCrearCajero token={token} onSuccess={showModal} />
              </div>
            </motion.div>
          )}

          {vista === "impresoras" && (
            <motion.div
              key="impresoras"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
            ></motion.div>
          )}
        </AnimatePresence>

        <Modal
          show={modalVisible}
          message={modalMessage}
          onClose={closeModal}
        />
      </div>

      <button
        className={`theme-toggle ${darkMode ? "active" : ""}`}
        onClick={() => setDarkMode(!darkMode)}
        aria-label="Cambiar tema"
      >
        <div className="circle">
          <i className={`fa-solid ${darkMode ? "fa-moon" : "fa-circle"}`} />
        </div>
      </button>

      <div
        className={`fixed-bottom text-center py-2 creador ${
          darkMode ? "dark-mode" : ""
        }`}
      >
        Creado por TeHagoLawebChile.com
      </div>
    </>
  );
};

export default VistaAdmin;
