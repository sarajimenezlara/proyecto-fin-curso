// Lo que está a medias se guarda en sessionStorage: sigue ahí al recargar
// y desaparece al cerrar la pestaña. Lo que ya se ha guardado va a la base de datos.

export function leer<T>(clave: string): T | null {
  try {
    return JSON.parse(sessionStorage.getItem(clave) ?? "null");
  } catch {
    return null; // si no se puede leer, se empieza de cero
  }
}

export function recordar(clave: string, valor: unknown): void {
  try {
    sessionStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    // Sin sitio o bloqueado por el navegador: la web funciona igual, sin recordar
  }
}

export function olvidar(clave: string): void {
  sessionStorage.removeItem(clave);
}

// Si cambia la cuenta se borra todo, para que nadie vea lo que otro dejó a medias.
// Sin sesión, el id es 0.
export function recordarSoloPara(usuarioId: number): void {
  if (leer("cuenta") === usuarioId) return;
  sessionStorage.clear();
  recordar("cuenta", usuarioId);
}
