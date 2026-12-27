type AreaTextoProps = { id: string; etiqueta: string; valor?: string };

function AreaTexto({ id, etiqueta, valor }: AreaTextoProps) {
  return (
    <div>
      <label htmlFor={id} className="block font-medium">
        {etiqueta} <span className="font-normal text-slate-600">(opcional)</span>
      </label>
      <textarea
        id={id}
        name={id}
        defaultValue={valor}
        rows={3}
        maxLength={2000}
        className="mt-1 w-full rounded-md border border-slate-400 bg-white px-3 py-2"
      />
    </div>
  );
}

export default AreaTexto;
