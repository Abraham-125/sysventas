import React, { useState, useEffect } from "react";
import "./Navbar.css";

type Props = {
  categoriaActual: string;
  onCambiarCategoria: (cat: string) => void;
  onAbrirBoleta: () => void;
};

const CATEGORIAS = ["Sushi", "Sandwich", "Casera"];
const SUCURSALES = ["Peñalolén", "San Diego"] as const;
type Sucursal = (typeof SUCURSALES)[number];

const Navbar: React.FC<Props> = ({ categoriaActual, onCambiarCategoria }) => {
  const usuario = JSON.parse(localStorage.getItem("usuario") ?? "{}");
  const [sucursal, setSucursal] = useState<Sucursal | "">("");

  // Actualizar sucursal cuando cambie localStorage
  useEffect(() => {
    const handleStorageChange = () => {
      const nuevaSucursal = localStorage.getItem("sucursal") ?? "";
      if (SUCURSALES.includes(nuevaSucursal as Sucursal)) {
        setSucursal(nuevaSucursal as Sucursal);
      } else {
        setSucursal("");
      }
      console.log(
        "Navbar: Sucursal actualizada desde localStorage:",
        nuevaSucursal
      );
    };

    // Escuchar eventos de cambio en localStorage
    window.addEventListener("storage", handleStorageChange);
    // Escuchar cambios manuales en la misma pestaña
    window.addEventListener("sucursalChange", handleStorageChange);
    // Sincronizar estado inicial
    handleStorageChange();
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("sucursalChange", handleStorageChange);
    };
  }, []);

  const capitalizar = (texto: string) =>
    texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();

  const nombreCompleto = `${capitalizar(usuario.nombre ?? "")} ${capitalizar(
    usuario.apellido ?? ""
  )}`;

  return (
    <div className="container-fluid">
      <div className="row navbar">
        <div className="col-2 d-flex align-items-center gap-2">
          <i className="bi bi-person-circle"></i>
          <h4 className="sesion mb-0">{nombreCompleto}</h4>
          <div className="flex-column select-sucursal">
            <label className="label-sucursal" htmlFor="sucursal">
              Sucursal: {sucursal ?? ""}
            </label>
          </div>
        </div>

        <div className="col-6 d-flex justify-content-center gap-4 btns-categorias">
          {CATEGORIAS.map((cat) => (
            <button
              key={cat}
              className={`btn btn-nav${
                cat === categoriaActual ? " active" : ""
              }`}
              onClick={() => onCambiarCategoria(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="col-2 d-flex justify-content-end">
          <button
            className="btn btn-cerrar-sesion"
            onClick={() => {
              console.log(
                "Navbar: Cerrando sesión, estableciendo sesionIniciada=true"
              );
              localStorage.setItem("sesionIniciada", "true"); // Preparar para mostrar modal en próximo inicio
              localStorage.removeItem("sucursal"); // Limpiar sucursal
              localStorage.removeItem("usuario");
              window.location.href = "/";
            }}
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
