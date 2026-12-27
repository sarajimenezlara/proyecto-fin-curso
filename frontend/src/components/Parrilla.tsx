import type { Escenario } from "../types/Festival";
import type { ActuacionConFavorita } from "../types/Horario";
import { aHora, aTramo, repartirEnCarriles, type Bloque } from "../utils/horario";
import BotonFavorita from "./BotonFavorita";

const ALTO_MINUTO = 1.4; // píxeles que ocupa un minuto

type ParrillaProps = {
  escenarios: Escenario[];
  actuaciones: ActuacionConFavorita[]; // las del día que se está viendo
  conRevision: Set<number>; // ids de las que tienen algún conflicto
  propuestas?: Set<number>; // ids de las que propone la IA y aún no están guardadas
  onElegir?: (actuacion: ActuacionConFavorita) => void; // si falta, no se pueden cambiar
  onFavorita?: (actuacion: ActuacionConFavorita) => void; // si falta, no sale la estrella
};

// El horario de un día: escenarios en columnas y horas en filas
function Parrilla({
  escenarios,
  actuaciones,
  conRevision,
  propuestas,
  onElegir,
  onFavorita,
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

  function pintarBloque(bloque: Bloque<ActuacionConFavorita>, carriles: number) {
    const { actuacion, desde, hasta, carril } = bloque;
    const revisar = conRevision.has(actuacion.id);
    const propuesta = propuestas?.has(actuacion.id) ?? false;
    const color = revisar ? "bg-red-700" : propuesta ? "bg-teal-700" : "bg-slate-700";
    const estilo = `flex h-full w-full flex-col justify-start overflow-hidden rounded px-2 py-0.5 text-left text-sm leading-tight text-white ${color} ${onFavorita ? "pr-9" : ""}`;
    const texto = (
      <>
        <span className="w-full truncate font-semibold">{actuacion.artista}</span>
        <span>
          {actuacion.hora_inicio} a {actuacion.hora_fin}
          {revisar && ", revisar"}
          {propuesta && ", propuesta"}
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
            className={`${estilo} ${revisar ? "hover:bg-red-800" : "hover:bg-slate-800"}`}
          >
            {texto}
          </button>
        ) : (
          <div className={estilo}>{texto}</div>
        )}
        {onFavorita && (
          <BotonFavorita
            artista={actuacion.artista}
            favorita={actuacion.favorita}
            onPulsar={() => onFavorita(actuacion)}
          />
        )}
      </li>
    );
  }

  return (
    // Con muchos escenarios se desplaza la parrilla, no la página entera
    <div className="overflow-x-auto rounded-md border border-slate-300 bg-white">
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
          >
            <h3 className="font-semibold">{escenario.nombre}</h3>
            <p className="text-sm text-slate-600">
              Abre de {escenario.hora_apertura} a {escenario.hora_cierre}
            </p>
          </div>
        ))}

        <div className="sticky left-0 z-10 bg-white" style={{ height: alto }}>
          {horas.map((h) => (
            <span
              key={h}
              className="absolute right-2 text-sm text-slate-600"
              style={{ top: (h - primera) * ALTO_MINUTO }}
            >
              {aHora(h)}
            </span>
          ))}
        </div>
        {columnas.map(({ escenario, abierto, bloques, carriles }) => (
          // El fondo gris son las horas en que el escenario está cerrado
          <div
            key={escenario.id}
            className="relative border-l border-slate-300 bg-slate-200"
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
