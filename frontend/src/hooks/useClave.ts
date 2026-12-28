import { useEffect, useRef, useState } from "react";
import { olvidar } from "../utils/recordar";

// El nombre con el que se recuerda algo. Lleva la dirección de la página, para no
// mezclar lo de un festival con lo de otro.
// Al recargar, React no llega a quitar el componente y lo recordado se queda.
// Si se quita (se cierra, se cancela o se cambia de página), se olvida.
export function useClave(nombre: string): string {
  const [clave] = useState(() => `${window.location.pathname}:${nombre}`);
  const reloj = useRef<number>(undefined);

  useEffect(() => {
    // En desarrollo, StrictMode quita y vuelve a poner cada componente al empezar.
    // Por eso no se olvida al instante: si vuelve a aparecer, se cancela.
    window.clearTimeout(reloj.current);
    return () => {
      reloj.current = window.setTimeout(() => olvidar(clave));
    };
  }, [clave]);

  return clave;
}
