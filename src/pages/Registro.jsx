import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/cliente.js";
import { useAuth } from "../context/AuthContext.jsx";
import Aviso from "../components/Aviso.jsx";

export default function Registro() {
  const { iniciarSesion } = useAuth();
  const navegar = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "", password2: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) return setError("Completa usuario y contraseña.");
    if (form.password !== form.password2) return setError("Las contraseñas no coinciden.");
    setError("");
    setEnviando(true);
    try {
      await api.registrar({ username: form.username.trim(), email: form.email.trim(), password: form.password });
      await iniciarSesion(form.username.trim(), form.password);
      navegar("/obras", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="tarjeta tarjeta--angosta">
      <h1>Crear cuenta</h1>
      <form className="formulario formulario--columna" onSubmit={enviar}>
        <label className="campo">Usuario<input name="username" autoComplete="username" value={form.username} onChange={cambiar} /></label>
        <label className="campo">Correo <small>opcional</small><input name="email" type="email" autoComplete="email" value={form.email} onChange={cambiar} /></label>
        <label className="campo">Contraseña <small>mínimo 8 caracteres</small><input name="password" type="password" autoComplete="new-password" value={form.password} onChange={cambiar} /></label>
        <label className="campo">Repite la contraseña<input name="password2" type="password" autoComplete="new-password" value={form.password2} onChange={cambiar} /></label>
        <Aviso>{error}</Aviso>
        <button type="submit" className="btn btn--primario" disabled={enviando}>{enviando ? "Creando…" : "Crear cuenta"}</button>
      </form>
      <p className="nota centrado">Es una demo: en el servidor gratuito las cuentas nuevas se borran cuando se reinicia.</p>
      <p className="centrado">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
    </section>
  );
}
