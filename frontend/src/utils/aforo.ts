// (3100, 5000) -> 62. Hacia abajo: 4990 de 5000 no es todavía el 100 %.
export function porcentaje(personas: number, aforo: number): number {
  return Math.floor((personas / aforo) * 100);
}

const CASI_LLENO = 90;

// El aviso que le toca a un escenario, o null si va bien
export function avisoDeAforo(
  personas: number,
  aforo: number,
): { texto: string; grave: boolean } | null {
  if (personas > aforo) {
    return { texto: `Supera el aforo en ${formatearNumero(personas - aforo)}`, grave: true };
  }
  if (personas === aforo) return { texto: "Aforo completo", grave: false };
  if (porcentaje(personas, aforo) >= CASI_LLENO) return { texto: "Casi lleno", grave: false };
  return null;
}

// "1 persona", "4.650 personas"
export function contarPersonas(n: number): string {
  return `${formatearNumero(n)} ${n === 1 ? "persona" : "personas"}`;
}

// "4.650". Sin useGrouping, en español los de cuatro cifras salen sin punto.
export function formatearNumero(n: number): string {
  return n.toLocaleString("es-ES", { useGrouping: "always" });
}
