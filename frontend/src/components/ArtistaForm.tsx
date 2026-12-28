import { escribirDescripcion } from "../services/iaApi";
import type { Artista, DatosArtista, Genero } from "../types/Artista";
import AreaTexto from "./AreaTexto";
import Campo from "./Campo";
import DescripcionConIA from "./DescripcionConIA";
import Formulario from "./Formulario";

type ArtistaFormProps = {
  artista?: Artista; // si falta, es un artista nuevo
  generos: Genero[];
  onGuardar: (datos: DatosArtista) => Promise<void>;
  onCancelar?: () => void;
};

function leerDatos(formData: FormData): DatosArtista {
  return {
    nombre: String(formData.get("nombre")),
    descripcion: String(formData.get("descripcion")),
    necesidades_tecnicas: String(formData.get("necesidades_tecnicas")),
    minutos_montaje: Number(formData.get("minutos_montaje")),
    generos: formData.getAll("generos").map(Number),
  };
}

function ArtistaForm({ artista, generos, onGuardar, onCancelar }: ArtistaFormProps) {
  const elegidos = artista?.generos.map((g) => g.id) ?? [];

  return (
    <Formulario
      textoBoton={artista ? "Guardar cambios" : "Añadir artista"}
      borrador={`artista-${artista?.id ?? "nuevo"}`}
      onGuardar={(formData) => onGuardar(leerDatos(formData))}
      onCancelar={onCancelar}
    >
      <Campo id="nombre" etiqueta="Nombre" defaultValue={artista?.nombre} maxLength={120} />
      <fieldset>
        <legend className="font-medium">Géneros</legend>
        <div className="mt-1 flex flex-wrap gap-x-5 gap-y-2">
          {generos.map((g) => (
            <label key={g.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                name="generos"
                value={g.id}
                defaultChecked={elegidos.includes(g.id)}
              />
              {g.nombre}
            </label>
          ))}
        </div>
      </fieldset>
      <DescripcionConIA
        valor={artista?.descripcion}
        onEscribir={(formData) =>
          escribirDescripcion({ tipo: "artista", ...leerDatos(formData) })
        }
      />
      <AreaTexto
        id="necesidades_tecnicas"
        etiqueta="Necesidades técnicas"
        valor={artista?.necesidades_tecnicas}
      />
      <Campo
        id="minutos_montaje"
        etiqueta="Minutos de montaje"
        type="number"
        min={0}
        max={240}
        defaultValue={artista?.minutos_montaje ?? 15}
      />
    </Formulario>
  );
}

export default ArtistaForm;
