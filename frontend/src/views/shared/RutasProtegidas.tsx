import { Navigate, Outlet } from "react-router-dom";

const RutasProtegidas = ({ rolPermitido }: { rolPermitido: string }) => {
  const token = localStorage.getItem("token");

  if (!token) return <Navigate to="/" />;

  try {
    const payload = JSON.parse(atob(token.split(".")[1])); // decodificamos JWT
    if (payload.rol !== rolPermitido) return <Navigate to="/" />;
  } catch (error) {
    console.log(error, "Error decodificando token");
    return <Navigate to="/" />;
  }

  return <Outlet />;
};

export default RutasProtegidas;
