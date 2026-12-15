import { useState } from "react";
import { api } from "../api/cliente.js";
import { TIPOS } from "../utils/tipos.js";
import { fmtCantidad, leerDecimal } from "../utils/formato.js";
import Aviso from "../components/Aviso.jsx";

/** Cálculo sin cuenta: usa el endpoint público POST /api/calcular/. */
export default function CalculoRapido() {
  const [datos, setDatos] = useState({ tipo: "muro", largo: "6", ancho: "0.2", alto: "2.4", cantidad: "1" });
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState("");
  const [calculando, setCalculando] = useState(false);
  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const medidas = TIPOS[datos.tipo].medidas;

  const calcular = async (e) => {
    e.preventDefault();
    const cuerpo = { tipo: datos.tipo, largo: leerDecimal(datos.largo), ancho: leerDecimal(datos.ancho), alto: leerDecimal(datos.alto), cantidad: Number(datos.cantidad) };
    if (![cuerpo.largo, cuerpo.ancho, cuerpo.alto].every((v) => v > 0)) return setError("Las medidas deben ser mayores que 0.");
    if (!Number.isInteger(cuerpo.cantidad) || cuerpo.cantidad < 1) return setError("La cantidad debe ser un entero mayor o igual a 1.");
    setError("");
    setCalculando(true);
    try {
      setResultado(await api.calcular(cuerpo));
    } catch (err) {
      setError(err.message);
    } finally {
      setCalculando(false);
    }
  };

  return (
    <section className="tarjeta tarjeta--media">
      <h1>Cálculo rápido</h1>
      <p className="nota">Cubica un elemento sin crear cuenta. El cálculo lo hace la API en el servidor.</p>
      <form className="formulario" onSubmit={calcular}>
        <label className="campo campo--ancho">Tipo
          <select name="tipo" value={datos.tipo} onChange={cambiar}>
            {Object.entries(TIPOS).map(([k, t]) => <option key={k} value={k}>{t.nombre}</option>)}
          </select>
        </label>
        <label className="campo">{medidas[0]} <small>m</small><input name="largo" inputMode="decimal" value={datos.largo} onChange={cambiar} /></label>
        <label className="campo">{medidas[1]} <small>m</small><input name="ancho" inputMode="decimal" value={datos.ancho} onChange={cambiar} /></label>
        <label className="campo">{medidas[2]} <small>m</small><input name="alto" inputMode="decimal" value={datos.alto} onChange={cambiar} /></label>
        <label className="campo">Cantidad<input name="cantidad" inputMode="numeric" value={datos.cantidad} onChange={cambiar} /></label>
        <div className="campo--ancho"><Aviso>{error}</Aviso></div>
        <div className="botones campo--ancho">
          <button type="submit" className="btn btn--primario" disabled={calculando}>{calculando ? "Calculando…" : "Calcular"}</button>
        </div>
      </form>
      {calculando && <p className="nota">Si el servidor estaba dormido, puede tardar hasta 1 minuto la primera vez.</p>}
      {resultado && (
        <div className="indicadores indicadores--dos" aria-live="polite">
          <div className="indicador"><span>Hormigón</span><strong>{fmtCantidad(resultado.volumen_m3)} m³</strong></div>
          <div className="indicador"><span>Moldaje</span><strong>{fmtCantidad(resultado.moldaje_m2)} m²</strong><small>{TIPOS[resultado.tipo].moldaje}</small></div>
        </div>
      )}
    </section>
  );
}
