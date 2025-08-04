import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "./Login.css";

function Login() {
  const [darkMode, setDarkMode] = useState(() => {
    const valorGuardado = localStorage.getItem("modoOscuro");
    return valorGuardado === "true";
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
    localStorage.setItem("modoOscuro", String(darkMode));
  }, [darkMode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:3001/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMensaje(data.error ?? "Error al iniciar sesión");
        return;
      }

      localStorage.setItem("usuario", JSON.stringify(data.usuario));
      localStorage.setItem("token", data.token);
      localStorage.setItem("sesionIniciada", "true");
      localStorage.removeItem("sucursal");
      console.log(
        "Login: Sesión iniciada, usuario:",
        data.usuario,
        "sesionIniciada=true, sucursal=null"
      );

      if (data.usuario.rol === "admin") {
        navigate("/admin");
      } else {
        navigate("/ventas");
      }
    } catch (error) {
      console.error("Login: Error de conexión:", error);
      setMensaje("Error de conexión");
    }
  };

  return (
    <div className="login-wrapper">
      <motion.img
        src="../src/assets/img/logo_2.webp"
        alt="logo"
        className="logo"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      />

      <motion.div
        key="login"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.5, delay: 0 }}
        className="form d-flex justify-content-center align-items-center flex-column"
      >
        <form onSubmit={handleLogin}>
          <h3 className="titulo text-center">Iniciar Sesión</h3>
          <input
            className="form-control mt-5"
            type="email"
            placeholder="Correo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="form-control mt-3"
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary col-12 mt-5">
            Ingresar
          </button>
        </form>
        {mensaje && <p>{mensaje}</p>}
      </motion.div>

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
    </div>
  );
}

export default Login;
