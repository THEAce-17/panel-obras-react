import { beforeEach, describe, expect, it, vi } from "vitest";
import { api, API_URL, ErrorApi, tokens } from "../src/api/cliente.js";

const respuesta = (estado, cuerpo) => ({
  ok: estado >= 200 && estado < 300,
  status: estado,
  text: async () => (cuerpo === undefined ? "" : JSON.stringify(cuerpo)),
  json: async () => cuerpo,
});

describe("cliente de la API", () => {
  beforeEach(() => { globalThis.fetch = vi.fn(); });

  it("inicia sesión y guarda los tokens", async () => {
    fetch.mockResolvedValueOnce(respuesta(200, { access: "A1", refresh: "R1" }));
    await api.iniciarSesion("demo", "demo12345");
    expect(fetch).toHaveBeenCalledWith(`${API_URL}/auth/token/`, expect.objectContaining({ method: "POST" }));
    expect(tokens.leer()).toEqual({ access: "A1", refresh: "R1", username: "demo" });
  });

  it("envía el token en las peticiones privadas y devuelve los resultados paginados", async () => {
    tokens.guardar({ access: "A1", refresh: "R1", username: "demo" });
    fetch.mockResolvedValueOnce(respuesta(200, { count: 1, results: [{ id: 1, nombre: "Casa" }] }));
    const obras = await api.listarObras();
    expect(obras).toEqual([{ id: 1, nombre: "Casa" }]);
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer A1");
  });

  it("renueva el token cuando vence y reintenta", async () => {
    tokens.guardar({ access: "VENCIDO", refresh: "R1", username: "demo" });
    fetch
      .mockResolvedValueOnce(respuesta(401, { detail: "Given token not valid for any token type" }))
      .mockResolvedValueOnce(respuesta(200, { access: "NUEVO" }))
      .mockResolvedValueOnce(respuesta(200, { results: [] }));
    await api.listarObras();
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(fetch.mock.calls[2][1].headers.Authorization).toBe("Bearer NUEVO");
    expect(tokens.leer().access).toBe("NUEVO");
  });

  it("cierra la sesión si el refresh también venció", async () => {
    tokens.guardar({ access: "VENCIDO", refresh: "VENCIDO", username: "demo" });
    fetch
      .mockResolvedValueOnce(respuesta(401, { detail: "Given token not valid for any token type" }))
      .mockResolvedValueOnce(respuesta(401, { detail: "Token is invalid or expired" }));
    await expect(api.listarObras()).rejects.toBeInstanceOf(ErrorApi);
    expect(tokens.leer()).toBeNull();
  });

  it("entrega un mensaje claro si no hay conexión", async () => {
    fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(api.calcular({})).rejects.toThrow(/No se pudo conectar/);
  });

  it("traduce el error de credenciales incorrectas", async () => {
    fetch.mockResolvedValueOnce(respuesta(401, { detail: "No active account found with the given credentials" }));
    await expect(api.iniciarSesion("x", "y")).rejects.toThrow("Usuario o contraseña incorrectos.");
  });
});
