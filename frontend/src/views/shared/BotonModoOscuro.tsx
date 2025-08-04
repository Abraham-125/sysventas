import React from "react";
import "./BotonModoOscuro.css";

const BotonModoOscuro: React.FC<{
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
}> = ({ darkMode, setDarkMode }) => {
  return (
    <button
      className={`theme-toggle ${darkMode ? "active" : ""}`}
      onClick={() => setDarkMode(!darkMode)}
      aria-label="Cambiar tema"
    >
      <div className="circle">
        <i className={`fa-solid ${darkMode ? "fa-moon" : "fa-circle"}`} />
      </div>
    </button>
  );
};

export default BotonModoOscuro;
