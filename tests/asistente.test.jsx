import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Asistente, { errorFila } from "../src/components/Asistente.jsx";
import { api, tokens } from "../src/api/cliente.js";

const respuesta = (estado, cuerpo) => ({
  ok: estado >= 200 && estado < 300, status: estado,
  text: async () => JSON.stringify(cuerpo), json: async () => cuerpo,
});

const PROPUESTA = {
  proveedor: "claude", modelo: "claude-haiku-5-5",
  elementos: [
    { tipo: "muro", codigo: "M-1", piso: "", largo: 6, ancho: 0.2, alto: 2.4, cantidad: 1, confianza: "alta", nota: "" },
    { tipo: "losa", codigo: "L-1", piso: "", largo: 5, ancho: 4, alto: 0.15, cantidad: 1, confianza: "baja", nota: "espesor asumido" },
  ],
  advertencias: ["L-1: no se indicó espesor, se asumió 0.15 m."],
};

function enrutar(rutas) {
  globalThis.fetch = vi.fn(async (url, opciones) => {
    const ruta = Object.keys(rutas).find((r) => url.includes(r));
    return rutas[ruta](opciones);
  });
}

describe("validación de filas", () => {
  it("detecta medidas y cantidades inválidas", () => {
    const fila = { codigo: "M-1", largo: "6", ancho: "0,2", alto: "2.4", cantidad: "1" };
    expect(errorFila(fila)).toBeNull();
    expect(errorFila({ ...fila, largo: "-1" })).toMatch(/largo/);
    expect(errorFila({ ...fila, cantidad: "1.5" })).toMatch(/cantidad/);
    expect(errorFila({ ...fila, codigo: " " })).toMatch(/código/);
  });
});

describe("Asistente", () => {
  beforeEach(() => tokens.guardar({ access: "A", refresh: "R", username: "demo" }));

  it("interpreta, permite editar y confirma solo lo seleccionado", async () => {
    let enviado;
    enrutar({
      "/asistente/estado/": () => respuesta(200, { proveedor: "claude", modelo: "claude-haiku-5-5", acepta_imagenes: true }),
      "/asistente/interpretar/": (op) => {
        expect(op.body).toBeInstanceOf(FormData);
        expect(op.headers["Content-Type"]).toBeUndefined(); // el navegador pone el boundary del multipart
        return respuesta(200, PROPUESTA);
      },
      "/elementos-lote/": (op) => { enviado = JSON.parse(op.body); return respuesta(201, []); },
    });
    const onAgregado = vi.fn();
    render(<Asistente obraId={3} onAgregado={onAgregado} />);

    expect(await screen.findByText("Claude (IA)")).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(/muro de 6 por 2,40/), { target: { value: "muro de 6 por 2,40, espesor 20 y una losa" } });
    fireEvent.click(screen.getByRole("button", { name: "Interpretar" }));

    expect(await screen.findByText(/se asumió 0.15 m/)).toBeInTheDocument();
    expect(screen.getByText("baja")).toBeInTheDocument();

    // corrige el espesor de la losa y excluye el muro
    fireEvent.change(screen.getAllByLabelText("Espesor")[1], { target: { value: "0,12" } }); // [0] es el espesor del muro
    fireEvent.click(screen.getByLabelText("Incluir M-1"));
    fireEvent.click(screen.getByRole("button", { name: "Agregar 1 a la obra" }));

    await waitFor(() => expect(onAgregado).toHaveBeenCalledWith(1));
    expect(enviado.elementos).toEqual([{ tipo: "losa", codigo: "L-1", piso: "", largo: 5, ancho: 4, alto: 0.12, cantidad: 1 }]);
    expect(globalThis.fetch.mock.calls.at(-1)[0]).toContain("/obras/3/elementos-lote/");
  });

  it("no envía si una fila es inválida y muestra errores de la API", async () => {
    enrutar({
      "/asistente/estado/": () => respuesta(200, { proveedor: "reglas", modelo: "reglas-v1", acepta_imagenes: false }),
      "/asistente/interpretar/": () => respuesta(200, PROPUESTA),
    });
    render(<Asistente obraId={1} />);
    expect(await screen.findByText("Intérprete local")).toBeInTheDocument();
    expect(screen.getByTitle(/Requiere un proveedor/)).toBeInTheDocument(); // sin IA no se suben fotos

    fireEvent.click(screen.getByRole("button", { name: "Interpretar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Escribe una descripción");

    fireEvent.click(screen.getByText("muro de 6 por 2,40, espesor 20"));
    fireEvent.click(screen.getByRole("button", { name: "Interpretar" }));
    await screen.findByText("Propuesta");
    fireEvent.change(screen.getAllByLabelText("Largo")[0], { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "Agregar 2 a la obra" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("M-1: largo debe estar");
    expect(globalThis.fetch.mock.calls.some(([u]) => u.includes("elementos-lote"))).toBe(false);
  });

  it("con Gemini gratis avisa sobre la privacidad de los datos", async () => {
    enrutar({ "/asistente/estado/": () => respuesta(200, { proveedor: "gemini", modelo: "gemini-3.6-flash", acepta_imagenes: true }) });
    render(<Asistente obraId={1} />);
    expect(await screen.findByText("Gemini (IA)")).toBeInTheDocument();
    expect(screen.getByText(/Google puede revisar/)).toBeInTheDocument();
  });

  it("muestra el límite de uso de la API", async () => {
    enrutar({
      "/asistente/estado/": () => respuesta(200, { proveedor: "claude", modelo: "x", acepta_imagenes: true }),
      "/asistente/interpretar/": () => respuesta(429, { detail: "Alcanzaste tu límite diario de consultas al asistente." }),
    });
    render(<Asistente obraId={1} />);
    fireEvent.change(screen.getByPlaceholderText(/muro de 6/), { target: { value: "muro" } });
    fireEvent.click(screen.getByRole("button", { name: "Interpretar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("límite diario");
  });
});

describe("cliente: interpretar", () => {
  it("arma un FormData con texto e imagen", async () => {
    tokens.guardar({ access: "A", refresh: "R" });
    globalThis.fetch = vi.fn(async () => respuesta(200, PROPUESTA));
    const archivo = new File(["x"], "plano.png", { type: "image/png" });
    await api.interpretar("muro", archivo);
    const body = globalThis.fetch.mock.calls[0][1].body;
    expect(body.get("texto")).toBe("muro");
    expect(body.get("imagen").name).toBe("plano.png");
  });
});
