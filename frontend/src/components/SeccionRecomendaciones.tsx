import { useRecordado } from "../hooks/useRecordado";
import { recomendarArtistas } from "../services/iaApi";
import type { Recomendacion } from "../types/Propuesta";
import Campo from "./Campo";
import Formulario from "./Formulario";

// La IA sugiere artistas de la web que encajan. Solo la ve quien organiza el festival.
function SeccionRecomendaciones({ festivalId }: { festivalId: number }) {
  const [recomendados, setRecomendados] = useRecordado<Recomendacion[] | null>(
    "recomendados",
    null,
  );

  async function pedir(formData: FormData): Promise<void> {
    const busca = String(formData.get("busca"));
    setRecomendados(await recomendarArtistas(festivalId, busca));
  }

  return (
    <section id="recomendacion" className="mt-12 scroll-mt-6">
      <h2 className="titular text-3xl">Recomendación de artistas</h2>
      <div className="mt-3 max-w-xl">
        <Formulario
          textoBoton="Recomendación"
          textoEnviando="Buscando artistas..."
          borrador="recomendacion"
          esConsulta
          onGuardar={pedir}
        >
          <Campo
            id="busca"
            etiqueta="¿Buscas algo en concreto? (opcional)"
            required={false}
            maxLength={500}
            placeholder="Algo para bailar al final de la noche"
          />
        </Formulario>
      </div>
      <div role="status">
        {recomendados?.length === 0 && (
          <p className="mt-3 text-slate-700">
            Ninguno de los artistas de la web encaja con lo que buscas.
          </p>
        )}
        {recomendados && recomendados.length > 0 && (
          <>
            <ul className="mt-4 divide-y divide-slate-200 bg-white">
              {recomendados.map(({ artista, motivo, ha_pedido_participar }) => (
                <li
                  key={artista.id}
                  className="p-4"
                >
                  <p className="titular text-2xl">{artista.nombre}</p>
                  <p className="text-slate-700">
                    {artista.generos.map((g) => g.nombre).join(", ") || "Sin géneros"}
                    {ha_pedido_participar && ". Ha pedido participar"}
                  </p>
                  <p className="mt-2">{motivo}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-slate-700">
              Si te gusta alguno, colócalo desde el horario.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

export default SeccionRecomendaciones;
