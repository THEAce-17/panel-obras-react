import { useEffect, useState } from "react";

/** Indicador de carga. Si tarda, explica que el servidor gratuito está despertando. */
export default function Cargando({ texto = "Cargando…" }) {
  const [lento, setLento] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLento(true), 4000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="cargando" role="status">
      <span className="cargando__rueda" aria-hidden="true" />
      <div>
        <p>{texto}</p>
        {lento && (
          <p className="nota">
            El servidor gratuito se duerme cuando no se usa y puede tardar hasta 1 minuto en despertar. Gracias por esperar.
          </p>
        )}
      </div>
    </div>
  );
}
