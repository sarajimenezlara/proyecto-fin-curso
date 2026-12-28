import type { ComponentProps } from "react";

type CampoProps = ComponentProps<"input"> & {
  id: string;
  etiqueta: string;
  ayuda?: string;
};

// Un input con su etiqueta. El id sirve también como name del formulario.
function Campo({ id, etiqueta, ayuda, ...input }: CampoProps) {
  return (
    <div>
      <label htmlFor={id} className="block font-medium">
        {etiqueta}
      </label>
      <input
        id={id}
        name={id}
        required
        aria-describedby={ayuda ? `${id}-ayuda` : undefined}
        className="mt-1 h-11 w-full rounded-sm border border-slate-500 bg-white px-3 py-2"
        {...input}
      />
      {ayuda && (
        <p id={`${id}-ayuda`} className="mt-1 text-sm text-slate-600">
          {ayuda}
        </p>
      )}
    </div>
  );
}

export default Campo;
