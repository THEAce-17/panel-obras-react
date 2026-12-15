import { useEffect, useState } from "react";
import { TIPOS } from "../utils/tipos.js";
import { leerDecimal } from "../utils/formato.js";
import Aviso from "./Aviso.jsx";

const VACIO = { tipo: "losa", codigo: "", piso: "", largo: "", ancho: "", alto: "", cantidad: "1" };

/** Formulario para crear o editar un elemento. Valida antes de enviar a la API. */
export default function FormElemento({ inicial, onGuardar, onCancelar, guardando }) {
  const [datos, setDatos] = useState(VACIO);
  const [error, setError] = useState("");

  useEffect(() => {
    setDatos(inicial ? { ...inicial, largo: String(+inicial.largo), ancho: String(+inicial.ancho), alto: String(+inicial.alto), cantidad: String(inicial.cantidad) } : VACIO);
    setError("");
  }, [inicial]);

  const cambiar = (e) => setDatos((d) => ({ ...d, [e.target.name]: e.target.value }));
  const medidas = TIPOS[datos.tipo].medidas;

  const enviar = async (e) => {
    e.preventDefault();
    const largo = leerDecimal(datos.largo), ancho = leerDecimal(datos.ancho), alto = leerDecimal(datos.alto);
    const cantidad = Number(datos.cantidad);
    if (!datos.codigo.trim()) return setError("Escribe un código para el elemento (ej: M-1).");
    const invalida = [[largo, medidas[0]], [ancho, medidas[1]], [alto, medidas[2]]].find(([v]) => !(v > 0));
    if (invalida) return setError(`${invalida[1]} debe ser mayor que 0.`);
    if (!Number.isInteger(cantidad) || cantidad < 1) return setError("La cantidad debe ser un entero mayor o igual a 1.");
    setError("");
    try {
      await onGuardar({ tipo: datos.tipo, codigo: datos.codigo.trim(), piso: datos.piso.trim(), largo, ancho, alto, cantidad });
      if (!inicial) setDatos((d) => ({ ...VACIO, tipo: d.tipo, piso: d.piso }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <fieldset className="tipos campo--ancho">
        <legend>Tipo de elemento</legend>
        <div className="tipos__opciones">
          {Object.entries(TIPOS).map(([clave, t]) => (
            <label key={clave} className={`tipo ${datos.tipo === clave ? "tipo--activo" : ""}`}>
              <input type="radio" name="tipo" value={clave} checked={datos.tipo === clave} onChange={cambiar} />
              {t.nombre}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="campo">Código
        <input name="codigo" value={datos.codigo} onChange={cambiar} placeholder="Ej: M-1 eje A" maxLength={50} />
      </label>
      <label className="campo">Piso / sector
        <input name="piso" value={datos.piso} onChange={cambiar} placeholder="Ej: Piso 1" maxLength={30} />
      </label>
      <label className="campo">{medidas[0]} <small>m</small>
        <input name="largo" value={datos.largo} onChange={cambiar} inputMode="decimal" />
      </label>
      <label className="campo">{medidas[1]} <small>m</small>
        <input name="ancho" value={datos.ancho} onChange={cambiar} inputMode="decimal" />
      </label>
      <label className="campo">{medidas[2]} <small>m</small>
        <input name="alto" value={datos.alto} onChange={cambiar} inputMode="decimal" />
      </label>
      <label className="campo">Cantidad
        <input name="cantidad" value={datos.cantidad} onChange={cambiar} inputMode="numeric" />
      </label>
      <p className="nota campo--ancho">Moldaje considerado: {TIPOS[datos.tipo].moldaje}.</p>
      <div className="campo--ancho"><Aviso>{error}</Aviso></div>
      <div className="botones campo--ancho">
        <button type="submit" className="btn btn--primario" disabled={guardando}>
          {guardando ? "Guardando…" : inicial ? "Guardar cambios" : "Agregar elemento"}
        </button>
        {inicial && <button type="button" className="btn btn--secundario" onClick={onCancelar}>Cancelar</button>}
      </div>
    </form>
  );
}
