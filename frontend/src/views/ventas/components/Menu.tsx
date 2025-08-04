import React from "react";
import type { Producto } from "../../../types";
import "./Menu.css";

type Props = {
  menu: { [subCategoria: string]: Producto[] };
  titulo: string;
  subCategoria: string;
  setSubCategoria: (sub: string) => void;
  agregarAlCarrito: (producto: Producto) => void;
};

// Función para capitalizar nombres y subcategorías
const capitalizar = (texto: string) =>
  texto
    .toLowerCase()
    .split(" ")
    .map((palabra) =>
      palabra.length > 0
        ? palabra.charAt(0).toUpperCase() + palabra.slice(1)
        : ""
    )
    .join(" ");

const Menu: React.FC<Props> = ({
  menu,
  titulo,
  subCategoria,
  setSubCategoria,
  agregarAlCarrito,
}) => {
  return (
    <div className="container-fluid menu-principal">
      <h1 className="titulo text-center my-2">{capitalizar(titulo)}</h1>
      <div className="row contenido-menu">
        {/* Botones subcategoría */}
        <div className="col-3 seccion-izquierda d-flex flex-column gap-2">
          {Object.keys(menu).map((sub) => (
            <button
              key={sub}
              className={`btn ${
                sub === subCategoria ? "btn-primary" : "btn-outline-secondary"
              } text-start`}
              onClick={() => setSubCategoria(sub)}
            >
              {capitalizar(sub)}
            </button>
          ))}
        </div>

        {/* Productos */}
        <div className="col-9 seccion-derecha d-flex flex-column gap-2">
          {menu[subCategoria]?.map((item, i) => (
            <button
              key={item.id ?? i}
              className="btn d-flex justify-content-between align-items-center btn-productos"
              onClick={() =>
                agregarAlCarrito({
                  ...item,
                  cocina: item.cocina, // ← reforzamos el campo
                })
              }
              style={{
                backgroundColor: i % 2 === 0 ? "#434349ff" : "#bfc0ccff",
                color: i % 2 === 0 ? "#ffffffff" : "#000000ff",
                border: "none",
                fontWeight: "bold",
              }}
            >
              <span>{capitalizar(item.nombre)}</span>
              <span>
                {new Intl.NumberFormat("es-CL", {
                  style: "currency",
                  currency: "CLP",
                }).format(item.precio)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Menu;
