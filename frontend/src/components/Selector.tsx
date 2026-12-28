import type { ComponentProps } from "react";

type SelectorProps = ComponentProps<"select"> & { id: string; etiqueta: string };

// Un select con su etiqueta. Igual que Campo, el id sirve también como name.
function Selector({ id, etiqueta, children, ...select }: SelectorProps) {
  return (
    <div>
      <label htmlFor={id} className="block font-medium">
        {etiqueta}
      </label>
      <select
        id={id}
        name={id}
        required
        className="mt-1 h-11 w-full rounded-sm border border-slate-500 bg-white px-3 py-2"
        {...select}
      >
        {children}
      </select>
    </div>
  );
}

export default Selector;
