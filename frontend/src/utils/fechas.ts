const formato = new Intl.DateTimeFormat("es-ES", { dateStyle: "long" });

// "2026-07-10" y "2026-07-11" -> "10-11 de julio de 2026"
export function formatearFechas(inicio: string, fin: string): string {
  // Con la hora, JavaScript usa la zona horaria local y no cambia de día
  const desde = new Date(`${inicio}T00:00`);
  const hasta = new Date(`${fin}T00:00`);
  return formato.formatRange(desde, hasta);
}

const formatoDia = new Intl.DateTimeFormat("es-ES", {
  weekday: "short",
  day: "numeric",
  month: "short",
});

// "2026-07-10" -> "vie, 10 jul"
export function formatearDia(dia: string): string {
  return formatoDia.format(new Date(`${dia}T00:00`));
}

const formatoDiaLargo = new Intl.DateTimeFormat("es-ES", { dateStyle: "long" });

// "2026-07-10" -> "10 de julio de 2026"
export function formatearDiaLargo(dia: string): string {
  return formatoDiaLargo.format(new Date(`${dia}T00:00`));
}

// Todos los días del festival, del primero al último
export function listarDias(inicio: string, fin: string): string[] {
  const dias: string[] = [];
  // En UTC (la Z), porque toISOString() siempre devuelve la fecha en UTC
  const fecha = new Date(`${inicio}T00:00Z`);
  const ultimo = new Date(`${fin}T00:00Z`);
  while (fecha <= ultimo) {
    dias.push(fecha.toISOString().slice(0, 10));
    fecha.setUTCDate(fecha.getUTCDate() + 1);
  }
  return dias;
}

// Suma o resta días: ("2026-07-10", -7) -> "2026-07-03"
export function sumarDias(dia: string, dias: number): string {
  const fecha = new Date(`${dia}T00:00Z`);
  fecha.setUTCDate(fecha.getUTCDate() + dias);
  return fecha.toISOString().slice(0, 10);
}

// ("21:30", "02:00") -> "de 21:30 a 02:00 del día siguiente"
export function formatearHoras(inicio: string, fin: string): string {
  return `de ${inicio} a ${fin}${fin <= inicio ? " del día siguiente" : ""}`;
}

// "2027-01-02" -> { semana: "sáb", numero: "2", mes: "ene 2027" }
export function partesDeFecha(dia: string): {
  semana: string;
  numero: string;
  mes: string;
} {
  const fecha = new Date(`${dia}T00:00`);
  const parte = (opciones: Intl.DateTimeFormatOptions) =>
    fecha.toLocaleDateString("es-ES", opciones);
  return {
    semana: parte({ weekday: "short" }),
    numero: parte({ day: "numeric" }),
    mes: `${parte({ month: "short" })} ${fecha.getFullYear()}`,
  };
}

type Momento = { dia: string; fecha: string; hora_inicio: string; hora_fin: string };

// Cuándo es una actuación, con el día real aunque cuente como la noche anterior:
// "11 de julio de 2026, de madrugada, de 00:00 a 01:45"
export function formatearMomento(a: Momento): string {
  const madrugada = a.fecha === a.dia ? "" : ", de madrugada";
  return `${formatearDiaLargo(a.fecha)}${madrugada}, de ${a.hora_inicio} a ${a.hora_fin}`;
}

// Solo la hora, para cuando la noche ya se ve al lado: "de 01:30 a 02:30, de madrugada"
export function formatearHorasDeNoche(a: Momento): string {
  const madrugada = a.fecha === a.dia ? "" : ", de madrugada";
  return `de ${a.hora_inicio} a ${a.hora_fin}${madrugada}`;
}
