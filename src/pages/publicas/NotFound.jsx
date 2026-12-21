import { Link } from 'react-router';
import { FaHome, FaFutbol, FaWhatsapp } from 'react-icons/fa';
import { linkWhatsapp } from '../../helpers/contacto';
import './NotFound.css';

const NotFound = () => {
  return (
    <section className="contenedor no-encontrado">
      <p className="no-encontrado__codigo">404</p>
      <h1 className="no-encontrado__titulo">Esta jugada quedó fuera de la cancha</h1>
      <p className="no-encontrado__texto">
        La página que buscás no existe o se movió. Volvé al inicio o reservá tu próximo partido.
      </p>
      <div className="no-encontrado__botones">
        <Link to="/" className="boton boton-verde">
          <FaHome />
          Ir al inicio
        </Link>
        <Link to="/canchas" className="boton boton-borde">
          <FaFutbol />
          Ver canchas
        </Link>
        <a
          href={linkWhatsapp('Hola FutZone, necesito ayuda con la página.')}
          target="_blank"
          rel="noreferrer"
          className="boton boton-borde"
        >
          <FaWhatsapp />
          Escribinos
        </a>
      </div>
    </section>
  );
};

export default NotFound;