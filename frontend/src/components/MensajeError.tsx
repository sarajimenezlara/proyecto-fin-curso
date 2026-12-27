function MensajeError({ texto }: { texto: string }) {
  if (!texto) return null;
  return (
    <p
      role="alert"
      className="rounded-sm border border-red-300 bg-red-50 px-3 py-2 text-red-800"
    >
      {texto}
    </p>
  );
}

export default MensajeError;
