import type { CSSProperties } from "react";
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

// Para que los botones y los enlaces de dentro usen el color del festival
export function acentoDeFestival(id: number): CSSProperties {
  return { "--acento": coloresDeFestival(id).fondo } as CSSProperties;
}

// Cada apartado de la web tiene un color pastel y otro fuerte de la misma familia
const APARTADOS: Record<string, { pastel: string; acento: string }> = {
  favoritos: { pastel: "#ffd0e0", acento: "#bc1464" }, // rosa
  "mi-ruta": { pastel: "#c9e0ff", acento: "#2443d6" }, // celeste
  artistas: { pastel: "#dfd3ff", acento: "#5e2ab0" }, // lila
  "mi-ficha": { pastel: "#dfd3ff", acento: "#5e2ab0" },
  "mis-actuaciones": { pastel: "#ffd9bd", acento: "#b04008" }, // melocotón
  "mis-turnos": { pastel: "#c6efd0", acento: "#0a6b45" }, // menta
  cuentas: { pastel: "#bdebe6", acento: "#0a6079" }, // turquesa
};
const FESTIVALES = { pastel: "#ffe68f", acento: "#0f1424" }; // amarillo y tinta

// ruta: la dirección de la página, por ejemplo "/mi-ruta"
export function coloresDeApartado(ruta: string): CSSProperties {
  const { pastel, acento } = APARTADOS[ruta.split("/")[1]] ?? FESTIVALES;
  return { "--pastel": pastel, "--acento": acento } as CSSProperties;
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
