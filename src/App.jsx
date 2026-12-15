import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import RutaPrivada from "./components/RutaPrivada.jsx";
import Login from "./pages/Login.jsx";
import Registro from "./pages/Registro.jsx";
import Obras from "./pages/Obras.jsx";
import ObraDetalle from "./pages/ObraDetalle.jsx";
import CalculoRapido from "./pages/CalculoRapido.jsx";
import NoEncontrado from "./pages/NoEncontrado.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/obras" replace />} />
        <Route path="login" element={<Login />} />
        <Route path="registro" element={<Registro />} />
        <Route path="calcular" element={<CalculoRapido />} />
        <Route element={<RutaPrivada />}>
          <Route path="obras" element={<Obras />} />
          <Route path="obras/:id" element={<ObraDetalle />} />
        </Route>
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  );
}
