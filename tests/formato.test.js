import { describe, expect, it } from "vitest";
import { fmtCantidad, fmtCLP, fmtMedida, leerDecimal, mensajeDeError } from "../src/utils/formato.js";

describe("formato", () => {
  it("formatea cantidades con 3 decimales y coma decimal", () => {
    expect(fmtCantidad("2.880")).toBe("2,880");
    expect(fmtCantidad(31.752)).toBe("31,752");
    expect(fmtCantidad("abc")).toBe("—");
  });

  it("formatea medidas sin ceros de sobra", () => {
    expect(fmtMedida("6.000")).toBe("6");
    expect(fmtMedida("0.150")).toBe("0,15");
  });

  it("formatea pesos chilenos", () => {
    expect(fmtCLP(7029460)).toMatch(/7\.029\.460/);
  });

  it("lee decimales con coma o punto", () => {
    expect(leerDecimal("0,15")).toBe(0.15);
    expect(leerDecimal(" 2.4 ")).toBe(2.4);
    expect(leerDecimal("")).toBeNaN();
  });

  it("traduce errores de la API", () => {
    expect(mensajeDeError({ detail: "No active account found with the given credentials" })).toBe("Usuario o contraseña incorrectos.");
    expect(mensajeDeError({ largo: ["Asegúrese de que este valor sea mayor o igual a 0.001."] })).toContain("largo:");
    expect(mensajeDeError({ non_field_errors: ["Error general"] })).toBe("Error general");
  });
});
