import type { Ref } from "react";

type AreaTextoProps = {
  id: string;
  etiqueta: string;
  valor?: string;
  filas?: number;
  maximo?: number; // de caracteres
  ayuda?: string;
  obligatorio?: boolean;
  ref?: Ref<HTMLTextAreaElement>; // para leerlo o cambiarlo desde fuera
};

function AreaTexto({
  id,
  etiqueta,
  valor,
  filas = 3,
  maximo = 2000,
  ayuda,
  obligatorio = false,
  ref,
}: AreaTextoProps) {
  return (
    <div>
      <label htmlFor={id} className="block font-medium">
        {etiqueta}{" "}
        {!obligatorio && (
          <span className="font-normal text-slate-600">(opcional)</span>
        )}
      </label>
      <textarea
        ref={ref}
        id={id}
        name={id}
        defaultValue={valor}
        rows={filas}
        required={obligatorio}
        maxLength={maximo}
        aria-describedby={ayuda ? `${id}-ayuda` : undefined}
        className="mt-1 w-full rounded-sm border border-slate-500 bg-white px-3 py-2"
      />
      {ayuda && (
        <p id={`${id}-ayuda`} className="mt-1 text-sm text-slate-600">
          {ayuda}
        </p>
      )}
    </div>
  );
}

export default AreaTexto;
