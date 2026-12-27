import type { ReactNode } from "react";

// Dibujos sencillos para los carteles, en un cuadrado de 200 x 200
const DIBUJOS: ReactNode[] = [
  // arcos
  <g key="arcos" fill="none" stroke="currentColor" strokeWidth="26">
    <circle cx="200" cy="200" r="175" />
    <circle cx="200" cy="200" r="120" />
    <circle cx="200" cy="200" r="65" />
    <circle cx="200" cy="200" r="13" />
  </g>,
  // olas
  <g key="olas" fill="none" stroke="currentColor" strokeWidth="15">
    {[30, 70, 110, 150, 190].map((y) => (
      <path key={y} d={`M-25 ${y}q25-34 50 0t50 0 50 0 50 0 50 0`} />
    ))}
  </g>,
  // carpa
  <g key="carpa" fill="currentColor">
    <path d="M100 25 0 200h28zM100 25 57 200h28zM100 25l15 175h28zM100 25l72 175h28z" />
  </g>,
  // focos
  <g key="focos" fill="currentColor">
    <path d="M200 200 0 178v-44zM200 200 0 84V22zM200 200 26 0h56zM200 200 124 0h44z" />
  </g>,
  // barras de sonido
  <g key="barras" fill="currentColor">
    {[70, 130, 95, 175, 120, 155].map((alto, i) => (
      <rect key={alto} x={4 + i * 34} y={200 - alto} width="22" height={alto} />
    ))}
  </g>,
];

// Cada festival tiene el suyo. Es decorativo y el lector de pantalla no lo lee.
function Motivo({ id, className }: { id: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
      className={className}
    >
      {DIBUJOS[id % DIBUJOS.length]}
    </svg>
  );
}

export default Motivo;
