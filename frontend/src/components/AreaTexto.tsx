import type { Ref } from "react";

type AreaTextoProps = {
  id: string;
  etiqueta: string;
  valor?: string;
  filas?: number;
  ref?: Ref<HTMLTextAreaElement>; // para leerlo o cambiarlo desde fuera
};

function AreaTexto({ id, etiqueta, valor, filas = 3, ref }: AreaTextoProps) {
  return (
    <div>
      <label htmlFor={id} className="block font-medium">
        {etiqueta} <span className="font-normal text-slate-600">(opcional)</span>
      </label>
      <textarea
        ref={ref}
        id={id}
        name={id}
        defaultValue={valor}
        rows={filas}
        maxLength={2000}
        className="mt-1 w-full rounded-md border border-slate-400 bg-white px-3 py-2"
      />
    </div>
  );
}

export default AreaTexto;
