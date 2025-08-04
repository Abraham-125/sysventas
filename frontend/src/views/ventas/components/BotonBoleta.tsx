import React from "react";
import "./BotonBoleta.css";

type Props = {};
const BotonBoleta: React.FC<Props> = () => (
  <button
    className="btn btn-boleta"
    data-bs-toggle="offcanvas"
    data-bs-target="#sidebarBoleta"
    data-bs-backdrop="static"
    data-bs-keyboard="false"
  >
    <i className="fa-solid fa-file-invoice-dollar me-2" aria-hidden="true" />
    Boleta
  </button>
);

export default BotonBoleta;
