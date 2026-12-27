const formato = new Intl.DateTimeFormat("es-ES", { dateStyle: "long" });

// "2026-07-10" y "2026-07-11" -> "10-11 de julio de 2026"
export function formatearFechas(inicio: string, fin: string): string {
  // Con la hora, JavaScript usa la zona horaria local y no cambia de día
  const desde = new Date(`${inicio}T00:00`);
  const hasta = new Date(`${fin}T00:00`);
  return formato.formatRange(desde, hasta);
}
