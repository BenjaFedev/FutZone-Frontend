import { Link } from 'react-router';
import { FaFutbol, FaMapMarkerAlt, FaRegClock } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  const anio = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__contenido">
        <div>
          <Link to="/" className="footer__logo">
            <FaFutbol />
            <span>Fut<span className="footer__logo-verde">Zone</span></span>
          </Link>
          <p className="footer__texto">
            Canchas de calidad, reservas online y todo el equipamiento que necesitás en un solo lugar.
          </p>
        </div>

        <div>
          <h3 className="footer__titulo">Navegación</h3>
          <ul className="footer__lista">
            <li><Link to="/canchas">Canchas</Link></li>
            <li><Link to="/tienda">Tienda</Link></li>
            <li><Link to="/quienes-somos">Quiénes somos</Link></li>
            <li><Link to="/galeria">Galería</Link></li>
            <li><Link to="/contacto">Contacto</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="footer__titulo">El complejo</h3>
          <ul className="footer__lista">
            <li>
              <FaMapMarkerAlt />
              Tucumán, Argentina
            </li>
            <li>
              <FaRegClock />
              Todos los días de 9 a 23 hs
            </li>
          </ul>
        </div>
      </div>

      <p className="footer__copy">© {anio} FutZone · Todos los derechos reservados</p>
    </footer>
  );
};

export default Footer;