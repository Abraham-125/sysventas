import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./views/login/Login";
import Ventas from "./views/ventas/Ventas";
import VistaAdmin from "./views/admin/VistaAdmin";
import RutasProtegidas from "./views/shared/RutasProtegidas";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<RutasProtegidas rolPermitido="admin" />}>
          <Route path="/admin" element={<VistaAdmin />} />
        </Route>
        <Route element={<RutasProtegidas rolPermitido="cajero" />}>
          <Route path="/ventas" element={<Ventas />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
