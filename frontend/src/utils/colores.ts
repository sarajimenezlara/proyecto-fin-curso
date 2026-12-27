import type { Escenario } from "../types/Festival";

// Cada festival tiene siempre los mismos colores y el mismo dibujo, según su id.
// El texto blanco y el claro se leen bien sobre el fondo (contraste mayor de 4,5).
const COLORES = [
  { fondo: "#2443d6", claro: "#ffe45c" }, // azul y amarillo
  { fondo: "#0a6b45", claro: "#d6fa7c" }, // verde y lima
  { fondo: "#5e2ab0", claro: "#ffc59e" }, // morado y melocotón
  { fondo: "#bc1464", claro: "#ffdfa6" }, // fucsia y vainilla
  { fondo: "#0a6079", claro: "#bdf5dc" }, // petróleo y menta
  { fondo: "#b04008", claro: "#ffebc2" }, // teja y crema
];

export function coloresDeFestival(id: number): { fondo: string; claro: string } {
  return COLORES[id % COLORES.length];
}

// Tonos claros para distinguir los escenarios de un festival
const TONOS = [
  "#ffdd7a",
  "#bcd4ff",
  "#bdebc3",
  "#ffc9dd",
  "#d8cbff",
  "#a8e8e1",
  "#ffcfa8",
  "#dde3ea",
];

export function colorDeEscenario(escenarios: Escenario[], id: number): string {
  const posicion = escenarios.findIndex((e) => e.id === id);
  return TONOS[Math.max(posicion, 0) % TONOS.length];
}
