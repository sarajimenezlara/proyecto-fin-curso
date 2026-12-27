import type { ComponentProps } from "react";

const ESTILOS = {
  principal: "border border-transparent bg-acento text-white hover:brightness-90",
  secundario: "border border-slate-500 bg-white text-tinta hover:bg-slate-100",
  marcado: "border border-transparent bg-slate-200 text-tinta hover:bg-slate-300",
  peligro: "border border-red-700 bg-white text-red-800 hover:bg-red-50",
};

type BotonProps = ComponentProps<"button"> & {
  estilo?: keyof typeof ESTILOS; // «marcado» es para lo que ya se ha guardado
  pequeno?: boolean; // para los que van en la esquina de una tarjeta
};

function Boton({ estilo = "principal", pequeno = false, ...boton }: BotonProps) {
  const tamano = pequeno ? "shrink-0 whitespace-nowrap px-2.5 py-1 text-sm" : "px-4 py-2";
  return (
    <button
      type="button"
      className={`rounded-sm font-semibold disabled:opacity-60 ${tamano} ${ESTILOS[estilo]}`}
      {...boton}
    />
  );
}

export default Boton;
