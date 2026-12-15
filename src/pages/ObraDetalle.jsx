import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/cliente.js";
import Asistente from "../components/Asistente.jsx";
import Aviso from "../components/Aviso.jsx";
import Cargando from "../components/Cargando.jsx";
import FormElemento from "../components/FormElemento.jsx";
import Resumen from "../components/Resumen.jsx";
import { TIPOS } from "../utils/tipos.js";
import { fmtCantidad, fmtMedida, leerDecimal } from "../utils/formato.js";

export default function ObraDetalle() {
  const { id } = useParams();
  const navegar = useNavigate();
  const [obra, setObra] = useState(null);
  const [elementos, setElementos] = useState([]);
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [precios, setPrecios] = useState(null);
  const [mensaje, setMensaje] = useState("");

  const recargar = useCallback(async () => {
    const [o, els, r] = await Promise.all([api.obtenerObra(id), api.listarElementos(id), api.resumenObra(id)]);
    setObra(o);
    setElementos(els);
    setResumen(r);
    setPrecios((p) => p ?? {
      precio_hormigon_m3: String(+o.precio_hormigon_m3),
      precio_moldaje_m2: String(+o.precio_moldaje_m2),
      desperdicio_hormigon_pct: String(+o.desperdicio_hormigon_pct),
    });
  }, [id]);

  useEffect(() => {
    recargar().catch((e) => setError(e.estado === 404 ? "Esta obra no existe o no te pertenece." : e.message));
  }, [recargar]);

  const avisar = (texto) => {
    setMensaje(texto);
    setTimeout(() => setMensaje(""), 2500);
  };

  const guardarElemento = async (datos) => {
    setGuardando(true);
    try {
      if (editando) await api.actualizarElemento(editando.id, datos);
      else await api.crearElemento({ ...datos, obra: Number(id) });
      avisar(editando ? `${datos.codigo} actualizado` : `${datos.codigo} agregado`);
      setEditando(null);
      await recargar();
    } finally {
      setGuardando(false);
    }
  };

  const eliminarElemento = async (el) => {
    if (!window.confirm(`¿Eliminar el elemento ${el.codigo}?`)) return;
    try {
      await api.eliminarElemento(el.id);
      if (editando?.id === el.id) setEditando(null);
      avisar(`${el.codigo} eliminado`);
      await recargar();
    } catch (e) { setError(e.message); }
  };

  const guardarPrecios = async (e) => {
    e.preventDefault();
    const valores = Object.fromEntries(Object.entries(precios).map(([k, v]) => [k, leerDecimal(v)]));
    if (Object.values(valores).some((v) => !(v >= 0))) return setError("Los precios y el desperdicio deben ser números mayores o iguales a 0.");
    if (valores.desperdicio_hormigon_pct > 100) return setError("El desperdicio no puede ser mayor a 100%.");
    setError("");
    try {
      await api.actualizarObra(id, valores);
      avisar("Precios actualizados");
      await recargar();
    } catch (err) { setError(err.message); }
  };

  const eliminarObra = async () => {
    if (!window.confirm(`¿Eliminar la obra "${obra.nombre}" y todos sus elementos?`)) return;
    try {
      await api.eliminarObra(id);
      navegar("/obras");
    } catch (e) { setError(e.message); }
  };

  if (error && !obra) return <><Aviso>{error}</Aviso><Link to="/obras">← Volver a mis obras</Link></>;
  if (!obra) return <Cargando texto="Cargando la obra…" />;

  return (
    <>
      <div className="titulo-pagina titulo-pagina--fila">
        <div>
          <Link to="/obras" className="volver">← Mis obras</Link>
          <h1>{obra.nombre}</h1>
          <p className="nota">{obra.direccion || "Sin dirección"}</p>
        </div>
        <button type="button" className="btn btn--peligro" onClick={eliminarObra}>Eliminar obra</button>
      </div>

      {mensaje && <p className="toast" role="status">{mensaje}</p>}
      <Aviso>{error}</Aviso>

      <Asistente obraId={Number(id)} onAgregado={async (n) => { avisar(`${n} elemento(s) agregado(s) por el asistente`); await recargar(); }} />

      <div className="rejilla">
        <section className="tarjeta">
          <h2>{editando ? `Editando ${editando.codigo}` : "Agregar elemento"}</h2>
          <FormElemento inicial={editando} onGuardar={guardarElemento} onCancelar={() => setEditando(null)} guardando={guardando} />
        </section>

        <section className="tarjeta">
          <h2>Precios de la obra</h2>
          <form className="formulario" onSubmit={guardarPrecios}>
            <label className="campo">Hormigón <small>CLP/m³</small>
              <input inputMode="numeric" value={precios.precio_hormigon_m3} onChange={(e) => setPrecios({ ...precios, precio_hormigon_m3: e.target.value })} /></label>
            <label className="campo">Moldaje <small>CLP/m²</small>
              <input inputMode="numeric" value={precios.precio_moldaje_m2} onChange={(e) => setPrecios({ ...precios, precio_moldaje_m2: e.target.value })} /></label>
            <label className="campo">Desperdicio <small>%</small>
              <input inputMode="decimal" value={precios.desperdicio_hormigon_pct} onChange={(e) => setPrecios({ ...precios, desperdicio_hormigon_pct: e.target.value })} /></label>
            <div className="botones campo--ancho"><button type="submit" className="btn btn--secundario">Guardar precios</button></div>
          </form>
        </section>
      </div>

      <section className="tarjeta">
        <h2>Elementos <span className="contador">{elementos.length}</span></h2>
        {elementos.length === 0 ? (
          <p className="vacio">Esta obra aún no tiene elementos. Agrega el primero en el formulario.</p>
        ) : (
          <div className="tabla-scroll">
            <table className="tabla">
              <thead>
                <tr><th>Código</th><th>Tipo</th><th>Piso</th><th>Medidas (m)</th><th className="num">Cant.</th><th className="num">Hormigón m³</th><th className="num">Moldaje m²</th><th><span className="sr">Acciones</span></th></tr>
              </thead>
              <tbody>
                {elementos.map((el) => (
                  <tr key={el.id} className={editando?.id === el.id ? "editando" : ""}>
                    <td><strong>{el.codigo}</strong></td>
                    <td><span className="etiqueta">{TIPOS[el.tipo]?.nombre ?? el.tipo}</span></td>
                    <td>{el.piso || "—"}</td>
                    <td className="medidas">{fmtMedida(el.largo)} × {fmtMedida(el.ancho)} × {fmtMedida(el.alto)}</td>
                    <td className="num">{el.cantidad}</td>
                    <td className="num">{fmtCantidad(el.volumen_m3)}</td>
                    <td className="num">{fmtCantidad(el.moldaje_m2)}</td>
                    <td className="acciones">
                      <button type="button" className="btn-texto" onClick={() => { setEditando(el); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Editar</button>
                      <button type="button" className="btn-texto btn-texto--peligro" onClick={() => eliminarElemento(el)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="tarjeta">
        <h2>Resumen y presupuesto</h2>
        <Resumen resumen={resumen} />
        <p className="nota">Calculado por la API. Cálculo simplificado: no descuenta intersecciones ni vanos.</p>
      </section>
    </>
  );
}
