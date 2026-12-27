import type { DatosFestival, Festival } from "../types/Festival";
import AreaTexto from "./AreaTexto";
import Campo from "./Campo";
import Formulario from "./Formulario";

type FestivalFormProps = {
  festival?: Festival; // si falta, es un festival nuevo
  onGuardar: (datos: DatosFestival) => Promise<void>;
  onCancelar: () => void;
};

function FestivalForm({ festival, onGuardar, onCancelar }: FestivalFormProps) {
  function guardar(formData: FormData): Promise<void> {
    const texto = (campo: string) => String(formData.get(campo));
    return onGuardar({
      nombre: texto("nombre"),
      lugar: texto("lugar"),
      tipo_musica: texto("tipo_musica"),
      descripcion: texto("descripcion"),
      fecha_inicio: texto("fecha_inicio"),
      fecha_fin: texto("fecha_fin"),
    });
  }

  return (
    <Formulario
      textoBoton={festival ? "Guardar cambios" : "Crear festival"}
      onGuardar={guardar}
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
      <AreaTexto id="descripcion" etiqueta="Descripción" valor={festival?.descripcion} />
    </Formulario>
  );
}

export default FestivalForm;
