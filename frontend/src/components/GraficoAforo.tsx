import type { ActuacionConPublico, RegistroAforo } from "../types/Aforo";
import type { Escenario } from "../types/Festival";
import { contarPersonas, porcentaje } from "../utils/aforo";
import { aHora, aMinutos, aTramo, type Tramo } from "../utils/horario";

type GraficoAforoProps = {
  escenario: Escenario;
  color: string; // el tono claro del escenario
  registros: RegistroAforo[]; // los de este escenario y este día
  actuaciones: ActuacionConPublico[]; // igual
  horas: Tramo; // el mismo en todos los escenarios, para poder compararlos
};

// Cómo se fue llenando un escenario, con quién tocaba en cada momento.
// La altura es el porcentaje del aforo: así se comparan escenarios grandes y pequeños.
function GraficoAforo({ escenario, color, registros, actuaciones, horas }: GraficoAforoProps) {
  if (registros.length === 0) {
    return (
      <section className="bg-white p-4 sm:p-5">
        <Titulo escenario={escenario} color={color} />
        <p className="mt-2 text-slate-700">Nadie apuntó el aforo este día.</p>
      </section>
    );
  }

  const puntos = registros.map((r) => ({
    ...r,
    minuto: aMinutos(r.hora),
    lleno: porcentaje(r.personas, escenario.aforo),
  }));
  const mayor = puntos.reduce((a, b) => (b.personas > a.personas ? b : a));
  const techo = Math.max(100, mayor.lleno) * 1.08; // un poco de aire por arriba
  const x = (minuto: number) => ((minuto - horas.desde) / (horas.hasta - horas.desde)) * 100;
  const y = (lleno: number) => 100 - (lleno / techo) * 100;

  const linea = puntos.map((p) => `${x(p.minuto)},${y(p.lleno)}`).join(" ");
  const area = `${x(puntos[0].minuto)},100 ${linea} ${x(puntos[puntos.length - 1].minuto)},100`;
  const resumen = `Máximo: ${contarPersonas(mayor.personas)} a las ${mayor.hora}, el ${mayor.lleno}\u00a0% del aforo.`;

  // Una marca cada dos horas en punto
  const marcas: number[] = [];
  for (let m = Math.ceil(horas.desde / 60) * 60; m <= horas.hasta; m += 120) marcas.push(m);

  return (
    <section className="bg-white p-4 sm:p-5">
      <Titulo escenario={escenario} color={color} />
      <p className="mt-2">{resumen}</p>
      {/* En el móvil se desplaza hacia los lados, para que quepan los nombres */}
      <div className="overflow-x-auto sm:overflow-visible">
        {/* El dibujo va en porcentajes para adaptarse al ancho. Los lectores de
            pantalla leen el resumen y la tabla de abajo, que tienen los mismos datos. */}
        <div aria-hidden="true" className="ml-12 mr-5 min-w-xl pt-9 text-xs text-slate-600 sm:min-w-0">
          <div className="relative h-40">
            {[0, 50, 100].map((nivel) => (
              <div
                key={nivel}
                className={`absolute inset-x-0 border-t ${nivel === 50 ? "border-slate-200" : "border-slate-500"}`}
                style={{ top: `${y(nivel)}%` }}
              >
                <span className="absolute right-full -translate-y-1/2 whitespace-nowrap pr-2">
                  {nivel} %
                </span>
                {nivel === 100 && <span className="absolute right-0 -translate-y-full">Aforo</span>}
              </div>
            ))}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible text-acento"
            >
              <polygon points={area} fill="currentColor" opacity="0.12" />
              <polyline
                points={linea}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {puntos.map((p) => (
              // La zona que se puede señalar o tocar es más grande que el punto que se ve
              <div
                key={p.id}
                className="absolute grid size-7 -translate-1/2 place-items-center hover:z-10"
                style={{ left: `${x(p.minuto)}%`, top: `${y(p.lleno)}%` }}
              >
                <span
                  className={`size-3 rounded-full ring-2 ring-white ${p.lleno > 100 ? "bg-red-700" : "bg-acento"}`}
                />
                <p
                  className={`absolute bottom-full hidden whitespace-nowrap rounded-sm bg-tinta px-2 py-1 text-sm text-white [:hover>&]:block ${lado(x(p.minuto))}`}
                >
                  {p.hora}: {contarPersonas(p.personas)}, {p.lleno} %
                </p>
              </div>
            ))}
          </div>
          <div className="relative mt-3 h-7">
            {actuaciones.map((a) => {
              const { desde, hasta } = aTramo(a.hora_inicio, a.hora_fin);
              return (
                <p
                  key={a.id}
                  title={`${a.artista}, de ${a.hora_inicio} a ${a.hora_fin}`}
                  className="absolute h-full truncate px-1.5 text-sm font-semibold leading-7 text-tinta"
                  style={{
                    left: `${x(desde)}%`,
                    width: `calc(${x(hasta) - x(desde)}% - 2px)`,
                    backgroundColor: color,
                  }}
                >
                  {a.artista}
                </p>
              );
            })}
          </div>
          <div className="relative mt-1 h-5">
            {marcas.map((m) => (
              <span
                key={m}
                className="absolute -translate-x-1/2 tabular-nums"
                style={{ left: `${x(m)}%` }}
              >
                {aHora(m)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// El texto de los puntos de los extremos se abre hacia dentro para no salirse
function lado(izquierda: number): string {
  if (izquierda < 25) return "left-0";
  return izquierda > 75 ? "right-0" : "";
}

function Titulo({ escenario, color }: { escenario: Escenario; color: string }) {
  return (
    <h3 className="titular inline-block px-2 py-1 text-xl" style={{ backgroundColor: color }}>
      {escenario.nombre}
    </h3>
  );
}

export default GraficoAforo;
