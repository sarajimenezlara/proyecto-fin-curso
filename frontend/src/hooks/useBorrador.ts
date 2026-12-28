import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { leer, olvidar, recordar } from "../utils/recordar";
import { useClave } from "./useClave";

type Borrador = {
  ref: RefObject<HTMLFormElement | null>;
  recuperado: boolean; // si al abrir la página había algo a medias
  guardar: () => void;
  borrar: () => void;
};

// Recuerda lo que se va escribiendo en un formulario y lo vuelve a poner al recargar.
// Sin nombre no recuerda nada: es lo que usa el de entrar, que tiene contraseña.
export function useBorrador(nombre?: string): Borrador {
  const ref = useRef<HTMLFormElement>(null);
  const clave = useClave(`borrador-${nombre}`);
  const [recuperado, setRecuperado] = useState(() => leer(clave) !== null);

  // Antes de que se pinte la página, para que no se vea el cambio
  useLayoutEffect(() => {
    const guardado = nombre ? leer<[string, string][]>(clave) : null;
    if (guardado && ref.current) rellenar(ref.current, guardado);
  }, [nombre, clave]);

  function guardar(): void {
    if (nombre && ref.current) recordar(clave, [...new FormData(ref.current)]);
  }

  function borrar(): void {
    olvidar(clave);
    setRecuperado(false);
  }

  return { ref, recuperado, guardar, borrar };
}

// Los datos son parejas [campo, valor]. De las casillas solo están las marcadas.
function rellenar(form: HTMLFormElement, datos: [string, string][]): void {
  for (const campo of form.elements) {
    if (campo instanceof HTMLInputElement && campo.type === "checkbox") {
      if (campo.name) {
        campo.checked = datos.some(([n, v]) => n === campo.name && v === campo.value);
      }
    } else if (
      campo instanceof HTMLInputElement ||
      campo instanceof HTMLTextAreaElement ||
      campo instanceof HTMLSelectElement
    ) {
      const valor = datos.find(([n]) => n === campo.name)?.[1];
      if (valor === undefined) continue;
      // Puede que esa opción ya no exista, por ejemplo un escenario borrado
      const existe =
        !(campo instanceof HTMLSelectElement) ||
        [...campo.options].some((o) => o.value === valor);
      if (existe) campo.value = valor;
    }
  }
}
