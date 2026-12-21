import { FaRegCalendar, FaRegClock } from 'react-icons/fa';
import { formatearFecha, formatearPrecio } from '../../helpers/formatos';
import { nombreTipo } from '../../helpers/canchas';
import './CardReserva.css';

const estados = {
  confirmada: { texto: 'Confirmada', clase: 'card-reserva__estado--confirmada' },
  cancelada: { texto: 'Cancelada', clase: 'card-reserva__estado--cancelada' },
  jugada: { texto: 'Jugada', clase: 'card-reserva__estado--jugada' }
};

const CardReserva = ({ reserva, estado, mostrarCancelar, puedeCancelar, cancelando, onCancelar }) => {
  const { texto, clase } = estados[estado];
  const cancha = reserva.cancha;

  return (
    <article className="card-reserva">
      {cancha?.imagen ? (
        <img src={cancha.imagen} alt={cancha.nombre} className="card-reserva__imagen" />
      ) : (
        <div className="card-reserva__imagen card-reserva__sin-imagen" />
      )}

      <div>
        <h3 className="card-reserva__nombre">{cancha?.nombre || 'Cancha eliminada'}</h3>
        <p className="card-reserva__tipo">{cancha ? nombreTipo(cancha.tipo) : '—'}</p>
        <p className="card-reserva__datos">
          <span>
            <FaRegCalendar />
            {formatearFecha(reserva.fecha)}
          </span>
          <span>
            <FaRegClock />
            {reserva.hora} hs
          </span>
          <span>{formatearPrecio(reserva.precio)}</span>
        </p>
      </div>

      <div className="card-reserva__acciones">
        <span className={`card-reserva__estado ${clase}`}>{texto}</span>

        {mostrarCancelar && (puedeCancelar ? (
          <button
            type="button"
            className="boton boton-peligro"
            disabled={cancelando}
            onClick={onCancelar}
          >
            {cancelando ? 'Cancelando...' : 'Cancelar'}
          </button>
        ) : (
          <p className="card-reserva__aviso">
            Faltan menos de 2 h: comunicate con el complejo para cancelar.
          </p>
        ))}
      </div>
    </article>
  );
};

export default CardReserva;