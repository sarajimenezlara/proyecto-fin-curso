import { Link } from "react-router";

// El logo de Festora es la acreditación que se lleva colgada en los festivales.
// Aquí va simplificado para que se vea bien en pequeño, y lleva a la portada.
function Logo() {
  return (
    <Link to="/" aria-label="Festora, ir a la portada" className="shrink-0">
      <img src="/logo.svg" alt="" width={264} height={64} className="h-8 w-auto sm:h-10" />
    </Link>
  );
}

export default Logo;
