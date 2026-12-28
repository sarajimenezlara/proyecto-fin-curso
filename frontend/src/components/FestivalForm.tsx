import type { DatosFestival, Festival } from "../types/Festival";
import { escribirDescripcion } from "../services/iaApi";
import Campo from "./Campo";
import DescripcionConIA from "./DescripcionConIA";
import Formulario from "./Formulario";

type FestivalFormProps = {
  festival?: Festival; // si falta, es un festival nuevo
  onGuardar: (datos: DatosFestival) => Promise<void>;
  onCancelar: () => void;
};

function leerDatos(formData: FormData): DatosFestival {
  const texto = (campo: string) => String(formData.get(campo));
  return {
    nombre: texto("nombre"),
    lugar: texto("lugar"),
    tipo_musica: texto("tipo_musica"),
    descripcion: texto("descripcion"),
    fecha_inicio: texto("fecha_inicio"),
    fecha_fin: texto("fecha_fin"),
  };
}

function FestivalForm({ festival, onGuardar, onCancelar }: FestivalFormProps) {
  return (
    <Formulario
      textoBoton={festival ? "Guardar cambios" : "Crear festival"}
      borrador="festival"
      onGuardar={(formData) => onGuardar(leerDatos(formData))}
      onCancelar={onCancelar}
    >
      <Campo id="nombre" etiqueta="Nombre" defaultValue={festival?.nombre} maxLength={150} />
      <Campo id="lugar" etiqueta="Lugar" defaultValue={festival?.lugar} maxLength={150} />
      <Campo
        id="tipo_musica"
        etiqueta="Tipo de música"
        defaultValue={festival?.tipo_musica}
        maxLength={60}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo
          id="fecha_inicio"
          etiqueta="Primer día"
          type="date"
          defaultValue={festival?.fecha_inicio}
        />
        <Campo
          id="fecha_fin"
          etiqueta="Último día"
          type="date"
          defaultValue={festival?.fecha_fin}
        />
      </div>
      <DescripcionConIA
        valor={festival?.descripcion}
        onEscribir={(formData) =>
          escribirDescripcion({ tipo: "festival", ...leerDatos(formData) })
        }
      />
    </Formulario>
  );
}

export default FestivalForm;
