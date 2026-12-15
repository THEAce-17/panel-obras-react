import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/cliente.js";
import Aviso from "../components/Aviso.jsx";
import Cargando from "../components/Cargando.jsx";
import { fmtCLP } from "../utils/formato.js";

export default function Obras() {
  const navegar = useNavigate();
  const [obras, setObras] = useState(null);
  const [error, setError] = useState("");
  const [nueva, setNueva] = useState({ nombre: "", direccion: "" });
  const [creando, setCreando] = useState(false);

  useEffect(() => {
    api.listarObras().then(setObras).catch((e) => setError(e.message));
  }, []);

  const crear = async (e) => {
    e.preventDefault();
    if (!nueva.nombre.trim()) return setError("Escribe el nombre de la obra.");
    setCreando(true);
    setError("");
    try {
      const obra = await api.crearObra({ nombre: nueva.nombre.trim(), direccion: nueva.direccion.trim(), precio_hormigon_m3: 0, precio_moldaje_m2: 0 });
      navegar(`/obras/${obra.id}`);
    } catch (err) {
      setError(err.message);
      setCreando(false);
    }
  };

  return (
    <>
      <div className="titulo-pagina">
        <h1>Mis obras</h1>
        <p className="nota">Elige una obra para ver sus elementos y presupuesto, o crea una nueva.</p>
      </div>

      <section className="tarjeta">
        <h2>Nueva obra</h2>
        <form className="formulario formulario--linea" onSubmit={crear}>
          <label className="campo">Nombre<input value={nueva.nombre} onChange={(e) => setNueva({ ...nueva, nombre: e.target.value })} placeholder="Ej: Edificio Los Aromos" maxLength={150} /></label>
          <label className="campo">Dirección<input value={nueva.direccion} onChange={(e) => setNueva({ ...nueva, direccion: e.target.value })} placeholder="Ej: Temuco" maxLength={200} /></label>
          <button type="submit" className="btn btn--primario" disabled={creando}>{creando ? "Creando…" : "Crear obra"}</button>
        </form>
      </section>

      <Aviso>{error}</Aviso>
      {obras === null && !error && <Cargando texto="Cargando tus obras…" />}
      {obras?.length === 0 && <p className="vacio">Todavía no tienes obras. Crea la primera arriba.</p>}

      <div className="grilla-obras">
        {obras?.map((o) => (
          <Link key={o.id} to={`/obras/${o.id}`} className="obra">
            <h3>{o.nombre}</h3>
            <p>{o.direccion || "Sin dirección"}</p>
            <dl>
              <div><dt>Elementos</dt><dd>{o.total_elementos}</dd></div>
              <div><dt>Hormigón</dt><dd>{fmtCLP(o.precio_hormigon_m3)}/m³</dd></div>
              <div><dt>Moldaje</dt><dd>{fmtCLP(o.precio_moldaje_m2)}/m²</dd></div>
            </dl>
          </Link>
        ))}
      </div>
    </>
  );
}
