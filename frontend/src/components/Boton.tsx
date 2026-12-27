import type { ComponentProps } from "react";

const ESTILOS = {
  principal: "bg-orange-700 text-white hover:bg-orange-800",
  secundario: "border border-slate-400 bg-white text-slate-900 hover:bg-slate-100",
  peligro: "border border-red-700 bg-white text-red-800 hover:bg-red-50",
};

type BotonProps = ComponentProps<"button"> & { estilo?: keyof typeof ESTILOS };

function Boton({ estilo = "principal", ...boton }: BotonProps) {
  return (
    <button
      type="button"
      className={`rounded-md px-4 py-2 font-semibold disabled:opacity-60 ${ESTILOS[estilo]}`}
      {...boton}
    />
  );
}

export default Boton;
