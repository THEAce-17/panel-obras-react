import { useEffect, useMemo, useState } from "react";
import { api } from "../api/cliente.js";
import { TIPOS } from "../utils/tipos.js";
import { leerDecimal } from "../utils/formato.js";
import Aviso from "./Aviso.jsx";

const MAX_CARACTERES = 2000;
const MAX_IMAGEN = 5 * 1024 * 1024;
const FORMATOS = ["image/jpeg", "image/png", "image/webp"];
const EJEMPLOS = [
  "muro de 6 por 2,40, espesor 20",
  "4 pilares de 30x30 de 2,5 m y viga V-1 luz 4 m 20x50",
  "losa de 8 x 6 espesor 15; 6 zapatas de 1,2x1,2 altura 60 cm",
];
const NOMBRE_PROVEEDOR = { gemini: "Gemini (IA)", claude: "Claude (IA)", openai: "OpenAI (IA)", reglas: "Intérprete local" };

/** Valida una fila editada antes de enviarla a la API. Devuelve un mensaje o null. */
export function errorFila(f) {
  if (!f.codigo?.trim()) return "falta el código";
  for (const campo of ["largo", "ancho", "alto"]) {
    const v = leerDecimal(f[campo]);
    if (!(v > 0 && v <= 500)) return `${campo} debe estar entre 0 y 500 m`;
  }
  const n = Number(f.cantidad);
  if (!Number.isInteger(n) || n < 1) return "cantidad inválida";
  return null;
}

/**
 * Asistente con IA: el usuario describe elementos (o sube la foto de un plano), la API devuelve una
 * PROPUESTA y el usuario la revisa, corrige y confirma. Nada se guarda sin confirmación.
 */
export default function Asistente({ obraId, onAgregado }) {
  const [estado, setEstado] = useState(null);
  const [texto, setTexto] = useState("");
  const [imagen, setImagen] = useState(null);
  const [vistaPrevia, setVistaPrevia] = useState("");
  const [filas, setFilas] = useState(null);
  const [advertencias, setAdvertencias] = useState([]);
  const [proveedor, setProveedor] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    api.estadoAsistente().then(setEstado).catch(() => setEstado(null));
  }, []);

  useEffect(() => {
    if (!imagen) return setVistaPrevia("");
    const url = URL.createObjectURL(imagen);
    setVistaPrevia(url);
    return () => URL.revokeObjectURL(url);
  }, [imagen]);

  const elegirImagen = (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    if (!FORMATOS.includes(archivo.type)) return setError("Usa una imagen JPG, PNG o WEBP.");
    if (archivo.size > MAX_IMAGEN) return setError("La imagen supera los 5 MB.");
    setError("");
    setImagen(archivo);
  };

  const interpretar = async (e) => {
    e.preventDefault();
    if (!texto.trim() && !imagen) return setError("Escribe una descripción o sube la foto de un plano.");
    setError("");
    setCargando(true);
    setFilas(null);
    try {
      const r = await api.interpretar(texto.trim(), imagen);
      setProveedor(r.proveedor);
      setAdvertencias(r.advertencias || []);
      setFilas(r.elementos.map((el, i) => ({
        ...el, id: i, incluir: true,
        largo: String(el.largo), ancho: String(el.ancho), alto: String(el.alto), cantidad: String(el.cantidad),
      })));
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const cambiarFila = (id, campo, valor) =>
    setFilas((fs) => fs.map((f) => (f.id === id ? { ...f, [campo]: valor } : f)));

  const seleccionadas = useMemo(() => (filas || []).filter((f) => f.incluir), [filas]);

  const confirmar = async () => {
    const conError = seleccionadas.map((f) => [f, errorFila(f)]).find(([, msg]) => msg);
    if (conError) return setError(`${conError[0].codigo || "Elemento"}: ${conError[1]}.`);
    setGuardando(true);
    setError("");
    try {
      await api.crearElementosLote(obraId, seleccionadas.map((f) => ({
        tipo: f.tipo, codigo: f.codigo.trim(), piso: f.piso.trim(),
        largo: leerDecimal(f.largo), ancho: leerDecimal(f.ancho), alto: leerDecimal(f.alto), cantidad: Number(f.cantidad),
      })));
      setFilas(null);
      setTexto("");
      setImagen(null);
      setAdvertencias([]);
      onAgregado?.(seleccionadas.length);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const aceptaImagenes = estado?.acepta_imagenes;

  return (
    <section className="tarjeta asistente" aria-labelledby="t-asistente">
      <div className="asistente__cabeza">
        <h2 id="t-asistente">Asistente con IA</h2>
        {estado && (
          <span className={`insignia ${estado.proveedor === "reglas" ? "" : "insignia--ia"}`} title={estado.modelo}>
            {NOMBRE_PROVEEDOR[estado.proveedor] ?? estado.proveedor}
          </span>
        )}
      </div>
      <p className="nota">
        Describe los elementos como los dirías en obra{aceptaImagenes ? " o sube la foto de un plano" : ""}. Revisas la
        propuesta antes de guardarla.
      </p>
      {estado?.proveedor === "gemini" && (
        <p className="nota asistente__privacidad">
          🔒 Demo con el plan gratuito de Gemini: Google puede revisar lo que envías. No subas planos ni datos reales o confidenciales.
        </p>
      )}

      <form className="asistente__form" onSubmit={interpretar}>
        <label className="campo campo--ancho">
          <span className="sr">Descripción</span>
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value.slice(0, MAX_CARACTERES))}
            rows={3}
            placeholder="Ej: muro de 6 por 2,40, espesor 20; 4 pilares de 30x30 de 2,5 m"
          />
        </label>
        <div className="asistente__ejemplos">
          {EJEMPLOS.map((ej) => (
            <button key={ej} type="button" className="chip" onClick={() => setTexto(ej)}>{ej}</button>
          ))}
        </div>
        <div className="asistente__acciones">
          <label className={`btn btn--secundario ${aceptaImagenes ? "" : "btn--deshabilitado"}`}
                 title={aceptaImagenes ? "Foto de un plano (JPG, PNG o WEBP, máx. 5 MB)" : "Requiere un proveedor de IA configurado"}>
            📷 Foto del plano
            <input type="file" accept={FORMATOS.join(",")} onChange={elegirImagen} disabled={!aceptaImagenes} hidden />
          </label>
          {vistaPrevia && (
            <span className="asistente__miniatura">
              <img src={vistaPrevia} alt="Plano seleccionado" />
              <button type="button" className="btn-texto" onClick={() => setImagen(null)}>Quitar</button>
            </span>
          )}
          <span className="nota asistente__contador">{texto.length}/{MAX_CARACTERES}</span>
          <button type="submit" className="btn btn--primario" disabled={cargando}>
            {cargando ? "Interpretando…" : "Interpretar"}
          </button>
        </div>
      </form>

      <Aviso>{error}</Aviso>

      {filas && (
        <div className="asistente__propuesta" aria-live="polite">
          <h3>Propuesta {proveedor && <small>· {NOMBRE_PROVEEDOR[proveedor] ?? proveedor}</small>}</h3>
          {advertencias.length > 0 && (
            <ul className="asistente__advertencias">
              {advertencias.map((a, i) => <li key={i}>⚠️ {a}</li>)}
            </ul>
          )}
          {filas.length === 0 ? (
            <p className="vacio">No se encontraron elementos. Prueba describiéndolos con sus medidas.</p>
          ) : (
            <>
              <div className="tabla-scroll">
                <table className="tabla tabla--editable">
                  <thead>
                    <tr><th><span className="sr">Incluir</span></th><th>Tipo</th><th>Código</th><th>Piso</th>
                      <th>Medida 1</th><th>Medida 2</th><th>Medida 3</th><th>Cant.</th><th>Confianza</th></tr>
                  </thead>
                  <tbody>
                    {filas.map((f) => {
                      const medidas = TIPOS[f.tipo].medidas;
                      const invalida = errorFila(f);
                      return (
                        <tr key={f.id} className={!f.incluir ? "excluida" : invalida ? "invalida" : ""}>
                          <td><input type="checkbox" aria-label={`Incluir ${f.codigo}`} checked={f.incluir}
                                     onChange={(e) => cambiarFila(f.id, "incluir", e.target.checked)} /></td>
                          <td>
                            <select aria-label="Tipo" value={f.tipo} onChange={(e) => cambiarFila(f.id, "tipo", e.target.value)}>
                              {Object.entries(TIPOS).map(([k, t]) => <option key={k} value={k}>{t.nombre}</option>)}
                            </select>
                          </td>
                          <td><input aria-label="Código" value={f.codigo} onChange={(e) => cambiarFila(f.id, "codigo", e.target.value)} /></td>
                          <td><input aria-label="Piso" value={f.piso} onChange={(e) => cambiarFila(f.id, "piso", e.target.value)} /></td>
                          {["largo", "ancho", "alto"].map((campo, i) => (
                            <td key={campo}>
                              <input aria-label={medidas[i]} title={`${medidas[i]} (m)`} inputMode="decimal" className="num"
                                     value={f[campo]} onChange={(e) => cambiarFila(f.id, campo, e.target.value)} />
                              <small className="asistente__medida">{medidas[i]}</small>
                            </td>
                          ))}
                          <td><input aria-label="Cantidad" inputMode="numeric" className="num" value={f.cantidad}
                                     onChange={(e) => cambiarFila(f.id, "cantidad", e.target.value)} /></td>
                          <td>
                            <span className={`confianza confianza--${f.confianza}`} title={f.nota || undefined}>{f.confianza}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="botones">
                <button type="button" className="btn btn--primario" onClick={confirmar} disabled={guardando || seleccionadas.length === 0}>
                  {guardando ? "Agregando…" : `Agregar ${seleccionadas.length} a la obra`}
                </button>
                <button type="button" className="btn btn--secundario" onClick={() => setFilas(null)}>Descartar</button>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
