/**
 * Cliente de la API REST de cubicación (Django REST Framework + JWT).
 * - Guarda los tokens en localStorage.
 * - Si el token de acceso vence (401), lo renueva una vez con el refresh y reintenta.
 */
import { mensajeDeError } from "../utils/formato.js";

export const API_URL = (import.meta.env.VITE_API_URL || "https://api-cubicacion-moldajes.onrender.com/api").replace(/\/$/, "");
const CLAVE = "panel-obras:tokens";

export class ErrorApi extends Error {
  constructor(mensaje, estado, datos) {
    super(mensaje);
    this.estado = estado;
    this.datos = datos;
  }
}

export const tokens = {
  leer() {
    try { return JSON.parse(localStorage.getItem(CLAVE)) || null; } catch { return null; }
  },
  guardar(valor) {
    try { localStorage.setItem(CLAVE, JSON.stringify(valor)); } catch { /* sin almacenamiento */ }
  },
  borrar() {
    try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
  },
};

let alExpirarSesion = () => {};
export function alCerrarSesion(fn) { alExpirarSesion = fn; }

async function leerCuerpo(respuesta) {
  if (respuesta.status === 204) return null;
  const texto = await respuesta.text();
  try { return texto ? JSON.parse(texto) : null; } catch { return texto; }
}

async function renovarToken() {
  const actuales = tokens.leer();
  if (!actuales?.refresh) return false;
  const r = await fetch(`${API_URL}/auth/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh: actuales.refresh }),
  });
  if (!r.ok) return false;
  const { access } = await r.json();
  tokens.guardar({ ...actuales, access });
  return true;
}

export async function pedir(ruta, { metodo = "GET", cuerpo, autenticado = true, reintento = true } = {}) {
  const headers = { Accept: "application/json" };
  const esFormulario = typeof FormData !== "undefined" && cuerpo instanceof FormData;
  if (cuerpo !== undefined && !esFormulario) headers["Content-Type"] = "application/json";
  const actuales = tokens.leer();
  if (autenticado && actuales?.access) headers.Authorization = `Bearer ${actuales.access}`;

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers,
      body: cuerpo === undefined ? undefined : esFormulario ? cuerpo : JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorApi("No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.", 0, null);
  }

  if (respuesta.status === 401 && autenticado && reintento && actuales?.refresh) {
    if (await renovarToken()) return pedir(ruta, { metodo, cuerpo, autenticado, reintento: false });
    tokens.borrar();
    alExpirarSesion();
  }

  const datos = await leerCuerpo(respuesta);
  if (!respuesta.ok) throw new ErrorApi(mensajeDeError(datos), respuesta.status, datos);
  return datos;
}

// Las listas de DRF vienen paginadas: { count, next, previous, results }
const resultados = (datos) => (Array.isArray(datos) ? datos : datos?.results ?? []);

export const api = {
  async iniciarSesion(username, password) {
    const datos = await pedir("/auth/token/", { metodo: "POST", cuerpo: { username, password }, autenticado: false });
    tokens.guardar({ ...datos, username });
    return datos;
  },
  registrar: (datos) => pedir("/auth/registro/", { metodo: "POST", cuerpo: datos, autenticado: false }),
  calcular: (datos) => pedir("/calcular/", { metodo: "POST", cuerpo: datos, autenticado: false }),

  listarObras: async () => resultados(await pedir("/obras/?page_size=100")),
  obtenerObra: (id) => pedir(`/obras/${id}/`),
  crearObra: (datos) => pedir("/obras/", { metodo: "POST", cuerpo: datos }),
  actualizarObra: (id, datos) => pedir(`/obras/${id}/`, { metodo: "PATCH", cuerpo: datos }),
  eliminarObra: (id) => pedir(`/obras/${id}/`, { metodo: "DELETE" }),
  resumenObra: (id) => pedir(`/obras/${id}/resumen/`),

  listarElementos: async (obraId) => resultados(await pedir(`/elementos/?obra=${obraId}&ordering=codigo`)),
  crearElemento: (datos) => pedir("/elementos/", { metodo: "POST", cuerpo: datos }),
  actualizarElemento: (id, datos) => pedir(`/elementos/${id}/`, { metodo: "PATCH", cuerpo: datos }),
  eliminarElemento: (id) => pedir(`/elementos/${id}/`, { metodo: "DELETE" }),
  crearElementosLote: (obraId, elementos) => pedir(`/obras/${obraId}/elementos-lote/`, { metodo: "POST", cuerpo: { elementos } }),

  estadoAsistente: () => pedir("/asistente/estado/"),
  interpretar(texto, imagen) {
    const datos = new FormData();
    if (texto) datos.append("texto", texto);
    if (imagen) datos.append("imagen", imagen);
    return pedir("/asistente/interpretar/", { metodo: "POST", cuerpo: datos });
  },
};
