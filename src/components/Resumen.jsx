import { TIPOS } from "../utils/tipos.js";
import { fmtCantidad, fmtCLP } from "../utils/formato.js";

export default function Resumen({ resumen }) {
  if (!resumen) return null;
  const { totales, presupuesto_clp: p, por_tipo } = resumen;
  return (
    <>
      <div className="indicadores">
        <div className="indicador"><span>Hormigón</span><strong>{fmtCantidad(totales.volumen_m3)} m³</strong>
          <small>con {fmtCantidad(totales.desperdicio_pct, 1)}% desperdicio: {fmtCantidad(totales.volumen_con_desperdicio_m3)} m³</small></div>
        <div className="indicador"><span>Moldaje</span><strong>{fmtCantidad(totales.moldaje_m2)} m²</strong><small>superficie a moldear</small></div>
        <div className="indicador"><span>Costo hormigón</span><strong>{fmtCLP(p.hormigon)}</strong></div>
        <div className="indicador"><span>Costo moldaje</span><strong>{fmtCLP(p.moldaje)}</strong></div>
        <div className="indicador indicador--total"><span>Presupuesto total</span><strong>{fmtCLP(p.total)}</strong></div>
      </div>
      {por_tipo.length > 0 && (
        <div className="tabla-scroll">
          <table className="tabla">
            <thead><tr><th>Tipo</th><th className="num">Unidades</th><th className="num">Hormigón m³</th><th className="num">Moldaje m²</th></tr></thead>
            <tbody>
              {por_tipo.map((f) => (
                <tr key={f.tipo}>
                  <td>{TIPOS[f.tipo]?.nombre ?? f.tipo}</td>
                  <td className="num">{f.cantidad}</td>
                  <td className="num">{fmtCantidad(f.volumen_m3)}</td>
                  <td className="num">{fmtCantidad(f.moldaje_m2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
