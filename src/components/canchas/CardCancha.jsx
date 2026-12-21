import { Link } from 'react-router';
import { FaLeaf, FaUsers, FaArrowRight } from 'react-icons/fa';
import { formatearPrecio } from '../../helpers/formatos';
import { nombreTipo, maxJugadores, nombreSuperficie } from '../../helpers/canchas';
import './CardCancha.css';

const CardCancha = ({ cancha }) => {
  return (
    <article className="card-cancha">
      <img src={cancha.imagen} alt={cancha.nombre} className="card-cancha__imagen" />
      <div className="card-cancha__cuerpo">
        <h3 className="card-cancha__nombre">{cancha.nombre}</h3>
        <p className="card-cancha__tipo">{nombreTipo(cancha.tipo)}</p>
        <p className="card-cancha__dato">
          <FaLeaf />
          {nombreSuperficie(cancha.superficie)}
        </p>
        <p className="card-cancha__dato">
          <FaUsers />
          Máx. {maxJugadores(cancha.tipo)} jugadores
        </p>
        <p className="card-cancha__precio">{formatearPrecio(cancha.precioHora)} / hora</p>
        <Link to={`/canchas/${cancha._id}`} className="boton boton-verde boton-ancho">
          Reservar
          <FaArrowRight />
        </Link>
      </div>
    </article>
  );
};

export default CardCancha;