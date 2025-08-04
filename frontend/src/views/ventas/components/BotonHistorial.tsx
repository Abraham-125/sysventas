import React from "react";
import "./BotonHistorial.css";

type Props = {
  onClick: () => void;
};

const BotonHistorial: React.FC<Props> = ({ onClick }) => (
  <button
    type="button"
    className="boton-historial d-flex align-items-center justify-content-center"
    onClick={onClick}
    aria-label="Abrir historial de ventas"
  >
    <i className="fa-solid fa-receipt me-2" aria-hidden="true" />
    Historial
  </button>
);

export default BotonHistorial;
