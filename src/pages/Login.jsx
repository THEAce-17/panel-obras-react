import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Aviso from "../components/Aviso.jsx";

export default function Login() {
  const { usuario, iniciarSesion } = useAuth();
  const navegar = useNavigate();
  const destino = useLocation().state?.desde || "/obras";
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={destino} replace />;

  const entrar = async (username, password) => {
    setError("");
    setEnviando(true);
    try {
      await iniciarSesion(username, password);
      navegar(destino, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  const enviar = (e) => {
    e.preventDefault();
    if (!form.username || !form.password) return setError("Completa usuario y contraseña.");
    entrar(form.username.trim(), form.password);
  };

  return (
    <section className="tarjeta tarjeta--angosta">
      <h1>Iniciar sesión</h1>
      <p className="nota">Gestiona tus obras, cubica elementos y obtén el presupuesto.</p>
      <form className="formulario formulario--columna" onSubmit={enviar}>
        <label className="campo">Usuario
          <input autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
        </label>
        <label className="campo">Contraseña
          <input type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        <Aviso>{error}</Aviso>
        <button type="submit" className="btn btn--primario" disabled={enviando}>{enviando ? "Ingresando…" : "Ingresar"}</button>
      </form>
      <div className="separador"><span>o</span></div>
      <button type="button" className="btn btn--secundario btn--ancho" disabled={enviando} onClick={() => entrar("demo", "demo12345")}>
        Probar con la cuenta demo
      </button>
      {enviando && <p className="nota centrado">Si es la primera visita del día, el servidor puede tardar hasta 1 minuto en despertar.</p>}
      <p className="centrado">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
    </section>
  );
}
