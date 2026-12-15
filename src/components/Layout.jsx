import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Layout() {
  const { usuario, cerrarSesion } = useAuth();
  const navegar = useNavigate();

  const salir = () => {
    cerrarSesion();
    navegar("/login");
  };

  return (
    <>
      <header className="cabecera">
        <div className="contenedor cabecera__fila">
          <NavLink to="/obras" className="marca">
            <span className="marca__icono" aria-hidden="true">
              <svg viewBox="0 0 32 32"><path d="M5 25h22M8 25V12h16v13M13 12V7h6v5" /></svg>
            </span>
            <span>
              <strong>Panel de Obras</strong>
              <small>Cubicación y moldajes</small>
            </span>
          </NavLink>
          <nav className="menu">
            {usuario && <NavLink to="/obras">Mis obras</NavLink>}
            <NavLink to="/calcular">Cálculo rápido</NavLink>
            {usuario ? (
              <>
                <span className="menu__usuario" title="Sesión iniciada">{usuario}</span>
                <button type="button" className="btn btn--fantasma" onClick={salir}>Salir</button>
              </>
            ) : (
              <NavLink to="/login" className="btn btn--fantasma">Ingresar</NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="contenedor principal">
        <Outlet />
      </main>
      <footer className="pie contenedor">
        Hecho por <a href="https://github.com/THEAce-17">Jairo Contreras</a> · React + API REST en Django ·{" "}
        <a href="https://github.com/THEAce-17/panel-obras-react">Código fuente</a>
      </footer>
    </>
  );
}
