import type { ComponentProps } from "react";

const ESTILOS = {
  principal: "bg-orange-700 text-white hover:bg-orange-800",
  secundario: "border border-slate-400 bg-white text-slate-900 hover:bg-slate-100",
  marcado: "border border-slate-200 bg-slate-200 text-slate-900 hover:bg-slate-300",
  peligro: "border border-red-700 bg-white text-red-800 hover:bg-red-50",
};

type BotonProps = ComponentProps<"button"> & {
  estilo?: keyof typeof ESTILOS; // «marcado» es para lo que ya se ha guardado
  pequeno?: boolean; // para los que van en la esquina de una tarjeta
};

function Boton({ estilo = "principal", pequeno = false, ...boton }: BotonProps) {
  const tamano = pequeno ? "px-2.5 py-1 text-sm" : "px-4 py-2";
  return (
    <button
      type="button"
      className={`rounded-md font-semibold disabled:opacity-60 ${tamano} ${ESTILOS[estilo]}`}
      {...boton}
    />
  );
}

export default Boton;
