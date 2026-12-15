import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../src/context/AuthContext.jsx";
import App from "../src/App.jsx";
import FormElemento from "../src/components/FormElemento.jsx";

const montar = (ruta = "/") =>
  render(
    <MemoryRouter initialEntries={[ruta]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider><App /></AuthProvider>
    </MemoryRouter>
  );

describe("navegación", () => {
  it("sin sesión, /obras redirige al login", () => {
    montar("/obras");
    expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
  });

  it("el cálculo rápido es público", () => {
    montar("/calcular");
    expect(screen.getByRole("heading", { name: "Cálculo rápido" })).toBeInTheDocument();
  });
});

describe("FormElemento", () => {
  it("cambia las etiquetas según el tipo de elemento", () => {
    render(<FormElemento onGuardar={vi.fn()} />);
    expect(screen.getByLabelText(/Espesor/)).toBeInTheDocument(); // losa
    fireEvent.click(screen.getByLabelText("Viga"));
    expect(screen.getByLabelText(/Peralte/)).toBeInTheDocument();
  });

  it("valida antes de enviar y convierte comas a punto", async () => {
    const onGuardar = vi.fn().mockResolvedValue();
    render(<FormElemento onGuardar={onGuardar} />);
    fireEvent.click(screen.getByRole("button", { name: "Agregar elemento" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Escribe un código");
    expect(onGuardar).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Código"), { target: { value: "L-1" } });
    fireEvent.change(screen.getByLabelText(/Largo/), { target: { value: "5" } });
    fireEvent.change(screen.getByLabelText(/Ancho/), { target: { value: "4" } });
    fireEvent.change(screen.getByLabelText(/Espesor/), { target: { value: "0,15" } });
    fireEvent.click(screen.getByRole("button", { name: "Agregar elemento" }));
    await waitFor(() => expect(onGuardar).toHaveBeenCalledWith({
      tipo: "losa", codigo: "L-1", piso: "", largo: 5, ancho: 4, alto: 0.15, cantidad: 1,
    }));
  });
});
