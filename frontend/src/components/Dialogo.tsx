import { useEffect, useRef, type ReactNode } from "react";
import Boton from "./Boton";

type DialogoProps = { titulo: string; children: ReactNode; onCerrar: () => void };

// Ventana encima de la página. <dialog> es HTML normal: ya se encarga
// del foco del teclado y de cerrarse con Escape.
function Dialogo({ titulo, children, onCerrar }: DialogoProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onCerrar}
      aria-labelledby="titulo-dialogo"
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-md bg-white p-6 text-slate-900 backdrop:bg-slate-900/60"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id="titulo-dialogo" className="text-xl font-semibold">
          {titulo}
        </h2>
        <Boton estilo="secundario" onClick={() => ref.current?.close()}>
          Cerrar
        </Boton>
      </div>
      {children}
    </dialog>
  );
}

export default Dialogo;
