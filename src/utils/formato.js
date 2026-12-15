/** Formatos chilenos para números, volúmenes y montos. */
const aNumero = (valor) => (typeof valor === "number" ? valor : Number(valor));

export function fmtCantidad(valor, decimales = 3) {
  const n = aNumero(valor);
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("es-CL", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
}

export function fmtMedida(valor) {
  const n = aNumero(valor);
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("es-CL", { maximumFractionDigits: 3 });
}

export function fmtCLP(valor) {
  const n = aNumero(valor);
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });
}

/** Convierte "0,15" o "0.15" en número. Devuelve NaN si no es válido. */
export function leerDecimal(texto) {
  if (texto === null || texto === undefined) return NaN;
  const limpio = String(texto).trim().replace(",", ".");
  if (limpio === "") return NaN;
  return Number(limpio);
}

/** Convierte los errores de Django REST Framework en un texto legible. */
export function mensajeDeError(datos) {
  if (!datos) return "Ocurrió un error inesperado.";
  if (typeof datos === "string") return datos;
  if (datos.detail) return traducir(datos.detail);
  const partes = Object.entries(datos).map(([campo, msgs]) => {
    const texto = Array.isArray(msgs) ? msgs.join(" ") : String(msgs);
    return campo === "non_field_errors" ? texto : `${campo}: ${texto}`;
  });
  return partes.join(" · ") || "Ocurrió un error inesperado.";
}

const TRADUCCIONES = {
  "No active account found with the given credentials": "Usuario o contraseña incorrectos.",
  "Given token not valid for any token type": "Tu sesión expiró. Inicia sesión de nuevo.",
  "Authentication credentials were not provided.": "Debes iniciar sesión.",
  "Not found.": "No encontrado.",
};
const traducir = (texto) => TRADUCCIONES[texto] || texto;
