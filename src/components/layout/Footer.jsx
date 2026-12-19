
import { Link } from 'react-router';
import { FaMapMarkerAlt, FaRegClock } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  const anio = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__contenido">
        <div className="footer__marca">
          <Link to="/" className="footer__logo" aria-label="FutZone - Inicio">
            <img
              src="/futzone-logo.png"
              alt="FutZone"
              className="footer__logo-imagen"
            />
          </Link>

          <p className="footer__texto">
            Tu pasión por el fútbol, en un solo lugar.
            Reservá tu cancha y encontrá todo el equipamiento que necesitás
            para disfrutar al máximo.
          </p>

          <span className="footer__frase">
            <span className="footer__punto"></span>
            Viví el fútbol. Jugá en FutZone.
          </span>
        </div>

        <div className="footer__columna">
          <h3 className="footer__titulo">Explorá FutZone</h3>

          <ul className="footer__lista">
            <li><Link to="/canchas">Reservar una cancha</Link></li>
            <li><Link to="/tienda">Tienda deportiva</Link></li>
            <li><Link to="/quienes-somos">Quiénes somos</Link></li>
            <li><Link to="/galeria">Galería</Link></li>
            <li><Link to="/contacto">Contacto</Link></li>
          </ul>
        </div>

        <div className="footer__columna">
          <h3 className="footer__titulo">Encontranos</h3>

          <div className="footer__info">
            <div className="footer__info-icono">
              <FaMapMarkerAlt />
            </div>
            <div>
              <span className="footer__info-label">Ubicación</span>
              <p>Tucumán, Argentina</p>
            </div>
          </div>

          <div className="footer__info">
            <div className="footer__info-icono">
              <FaRegClock />
            </div>
            <div>
              <span className="footer__info-label">Horario</span>
              <p>Todos los días</p>
              <p>De 9 a 23 hs</p>
            </div>
          </div>

          <Link to="/contacto" className="footer__contacto">
            Contactanos <span>→</span>
          </Link>
        </div>
      </div>

      <div className="footer__inferior">
        <p>© {anio} FutZone. Todos los derechos reservados.</p>
        <span className="footer__inferior-marca">
          <span></span> Fútbol para todos.
        </span>
      </div>
    </footer>
  );
};

export default Footer;
