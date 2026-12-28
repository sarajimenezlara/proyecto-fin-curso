import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { leer, recordar } from "../utils/recordar";
import { useClave } from "./useClave";

// Igual que useState, pero el valor sigue ahí al recargar la página.
export function useRecordado<T>(
  nombre: string,
  inicial: T,
): [T, Dispatch<SetStateAction<T>>] {
  const clave = useClave(nombre);
  const [valor, setValor] = useState<T>(() => leer<T>(clave) ?? inicial);

  useEffect(() => recordar(clave, valor), [clave, valor]);

  return [valor, setValor];
}
