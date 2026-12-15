import { Link } from "react-router-dom";

export default function NoEncontrado() {
  return (
    <section className="tarjeta tarjeta--angosta centrado">
      <h1>Página no encontrada</h1>
      <p><Link to="/obras">Ir a mis obras</Link></p>
    </section>
  );
}
