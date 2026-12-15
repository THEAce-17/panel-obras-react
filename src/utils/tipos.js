export const TIPOS = {
  losa: { nombre: "Losa", medidas: ["Largo", "Ancho", "Espesor"], moldaje: "Fondo + bordes" },
  muro: { nombre: "Muro", medidas: ["Largo", "Espesor", "Altura"], moldaje: "2 caras + 2 cabezas" },
  pilar: { nombre: "Pilar", medidas: ["Lado A", "Lado B", "Altura"], moldaje: "4 caras" },
  viga: { nombre: "Viga", medidas: ["Luz", "Base", "Peralte"], moldaje: "Fondo + 2 costados" },
  fundacion: { nombre: "Fundación", medidas: ["Largo", "Ancho", "Altura"], moldaje: "Perímetro (fondo = terreno)" },
};
