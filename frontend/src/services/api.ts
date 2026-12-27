// Todas las peticiones a PHP pasan por aquí.
// Si la API responde con un error, lanza un Error con su mensaje.
export async function pedir<T>(
  ruta: string,
  opciones: RequestInit = {},
): Promise<T> {
  const response = await fetch(`/api/${ruta}`, opciones);
  const datos = await response.json().catch(() => null);
  if (!response.ok || datos === null) {
    throw new Error(datos?.error ?? "No se ha podido conectar con el servidor.");
  }
  return datos as T;
}
