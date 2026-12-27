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

// Igual que pedir, pero enviando datos en JSON
export function enviar<T>(
  metodo: "POST" | "PUT" | "DELETE",
  ruta: string,
  cuerpo: object = {},
): Promise<T> {
  return pedir<T>(ruta, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
  });
}

export function mensajeDeError(error: unknown): string {
  return error instanceof Error ? error.message : "Ha ocurrido un error.";
}
