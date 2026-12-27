import type { Escenario } from "../types/Festival";
import type { ActuacionConRuta } from "../types/Horario";
import { colorDeEscenario } from "../utils/colores";
import { aHora, aTramo, repartirEnCarriles, type Bloque } from "../utils/horario";

const ALTO_MINUTO = 1.4; // píxeles que ocupa un minuto

type ParrillaProps = {
  escenarios: Escenario[];
  actuaciones: ActuacionConRuta[]; // las del día que se está viendo
  conRevision: Set<number>; // ids de las que tienen algún conflicto
  propuestas?: Set<number>; // ids de las que son solo una propuesta
  onElegir?: (actuacion: ActuacionConRuta) => void; // si falta, no se pueden cambiar
};

// El horario de un día: escenarios en columnas y horas en filas
function Parrilla({
  escenarios,
  actuaciones,
  conRevision,
  propuestas,
  onElegir,
}: ParrillaProps) {
  const columnas = escenarios.map((escenario) => ({
    escenario,
    abierto: aTramo(escenario.hora_apertura, escenario.hora_cierre),
    ...repartirEnCarriles(
      actuaciones.filter((a) => a.escenario_id === escenario.id),
    ),
  }));

  // De la primera a la última hora que haga falta enseñar, en horas completas
  const tramos = columnas.flatMap((c) => [c.abierto, ...c.bloques]);
  const primera = Math.floor(Math.min(...tramos.map((t) => t.desde)) / 60) * 60;
  const ultima = Math.ceil(Math.max(...tramos.map((t) => t.hasta)) / 60) * 60;
  const horas = Array.from(
    { length: (ultima - primera) / 60 },
    (_, i) => primera + i * 60,
  );

  const alto = (ultima - primera) * ALTO_MINUTO;
  const posicion = (desde: number, hasta: number) => ({
    top: (desde - primera) * ALTO_MINUTO,
    height: (hasta - desde) * ALTO_MINUTO,
  });

  const tono = (escenarioId: number) => colorDeEscenario(escenarios, escenarioId);

  function pintarBloque(bloque: Bloque<ActuacionConRuta>, carriles: number) {
    const { actuacion, desde, hasta, carril } = bloque;
    const revisar = conRevision.has(actuacion.id);
    const propuesta = propuestas?.has(actuacion.id) ?? false;
    // Lo que pide atención va en un color fuerte, y el resto, en el de su escenario
    const color = revisar
      ? "bg-red-700 text-white"
      : propuesta
        ? "bg-teal-700 text-white"
        : actuacion.en_ruta
          ? "bg-acento text-white"
          : "text-tinta";
    const fondo = {
      backgroundColor: color === "text-tinta" ? tono(actuacion.escenario_id) : undefined,
    };
    const estilo = `flex h-full w-full flex-col justify-start overflow-hidden rounded-sm px-2 py-1 text-left text-sm leading-tight ${color}`;
    const texto = (
      <>
        <span className="titular w-full truncate pb-0.5 text-base">{actuacion.artista}</span>
        <span>
          {actuacion.hora_inicio} a {actuacion.hora_fin}
          {revisar && ", revisar"}
          {propuesta && ", propuesta"}
          {actuacion.en_ruta && ", en mi ruta"}
        </span>
      </>
    );
    return (
      <li
        key={actuacion.id}
        className="absolute p-px"
        style={{
          ...posicion(desde, hasta),
          minHeight: 22,
          left: `${(carril * 100) / carriles}%`,
          width: `${100 / carriles}%`,
        }}
      >
        {onElegir ? (
          <button
            type="button"
            onClick={() => onElegir(actuacion)}
            className={`${estilo} hover:brightness-90`}
            style={fondo}
          >
            {texto}
          </button>
        ) : (
          <div className={estilo} style={fondo}>
            {texto}
          </div>
        )}
      </li>
    );
  }

  return (
    // Con muchos escenarios se desplaza la parrilla, no la página entera
    <div className="overflow-x-auto border border-slate-300 bg-white">
      <div
        className="grid"
        style={{
          gridTemplateColumns: `3.5rem ${columnas
            .map((c) => `minmax(${Math.max(11, c.carriles * 8)}rem, 1fr)`)
            .join(" ")}`,
        }}
      >
        <div className="sticky left-0 z-10 border-b border-slate-300 bg-white" />
        {columnas.map(({ escenario }) => (
          <div
            key={escenario.id}
            className="border-b border-l border-slate-300 px-3 py-2"
            style={{ backgroundColor: tono(escenario.id) }}
          >
            <h3 className="titular text-xl">{escenario.nombre}</h3>
            <p className="text-sm">
              Abre de {escenario.hora_apertura} a {escenario.hora_cierre}
            </p>
          </div>
        ))}

        <div className="sticky left-0 z-10 bg-white" style={{ height: alto }}>
          {horas.map((h) => (
            <span
              key={h}
              className="absolute right-2 text-sm font-medium text-slate-600"
              style={{ top: (h - primera) * ALTO_MINUTO }}
            >
              {aHora(h)}
            </span>
          ))}
        </div>
        {columnas.map(({ escenario, abierto, bloques, carriles }) => (
          // El fondo rayado son las horas en que el escenario está cerrado
          <div
            key={escenario.id}
            className="relative rayado border-l border-slate-300"
            style={{ height: alto }}
          >
            <div
              className="absolute inset-x-0 bg-white"
              style={posicion(abierto.desde, abierto.hasta)}
            />
            {horas.map((h) => (
              <div
                key={h}
                className="absolute inset-x-0 border-t border-slate-200"
                style={{ top: (h - primera) * ALTO_MINUTO }}
              />
            ))}
            <ul aria-label={`Actuaciones en ${escenario.nombre}`}>
              {bloques.map((b) => pintarBloque(b, carriles))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Parrilla;
