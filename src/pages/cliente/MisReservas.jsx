import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import api from '../../helpers/api';
import { alerta } from '../../helpers/alertas';
import { formatearFecha } from '../../helpers/formatos';
import { minutosHasta } from '../../helpers/fechas';
import CardReserva from '../../components/reservas/CardReserva';
import './MisReservas.css';

const MisReservas = () => {
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [pestania, setPestania] = useState('proximas');
  const [cancelandoId, setCancelandoId] = useState('');

  useEffect(() => {
    const obtenerReservas = async () => {
      try {
        const { data } = await api.get('/reservas/mias');
        setReservas(data);
      } catch (error) {
        setError(error.mensaje);
      } finally {
        setCargando(false);
      }
    };

    obtenerReservas();
  }, []);

  const estadoDe = (reserva) => {
    if (reserva.estado === 'cancelada') return 'cancelada';
    return minutosHasta(reserva.fecha, reserva.hora) > 0 ? 'confirmada' : 'jugada';
  };

  const proximas = reservas
    .filter((reserva) => estadoDe(reserva) === 'confirmada')
    .sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`));

  const historial = reservas.filter((reserva) => estadoDe(reserva) !== 'confirmada');

  const lista = pestania === 'proximas' ? proximas : historial;

  const cancelar = async (reserva) => {
    const nombre = reserva.cancha?.nombre || 'la cancha';

    const confirmacion = await alerta.fire({
      icon: 'warning',
      title: '¿Cancelar tu reserva?',
      html: `<b>${nombre}</b><br>${formatearFecha(reserva.fecha)} a las ${reserva.hora} hs`,
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'Volver'
    });

    if (!confirmacion.isConfirmed) return;

    setCancelandoId(reserva._id);

    try {
      await api.patch(`/reservas/${reserva._id}/cancelar`);

      setReservas((actuales) => actuales.map((actual) => (
        actual._id === reserva._id ? { ...actual, estado: 'cancelada' } : actual
      )));

      alerta.fire({
        icon: 'success',
        title: 'Reserva cancelada',
        text: 'El turno quedó libre para otra persona.'
      });
    } catch (error) {
      alerta.fire({
        icon: 'error',
        title: 'No pudimos cancelar',
        text: error.mensaje
      });
    } finally {
      setCancelandoId('');
    }
  };

  return (
    <section className="contenedor">
      <h1 className="titulo-seccion">Mis reservas</h1>

      <div className="mis-reservas__pestanias">
        <button
          type="button"
          className={`mis-reservas__pestania ${pestania === 'proximas' ? 'mis-reservas__pestania--activa' : ''}`}
          onClick={() => setPestania('proximas')}
        >
          Próximas ({proximas.length})
        </button>
        <button
          type="button"
          className={`mis-reservas__pestania ${pestania === 'historial' ? 'mis-reservas__pestania--activa' : ''}`}
          onClick={() => setPestania('historial')}
        >
          Historial ({historial.length})
        </button>
      </div>

      {cargando && <div className="cargando" />}

      {error && <p className="mensaje mensaje-error">{error}</p>}

      {!cargando && !error && lista.length === 0 && (
        <div className="mensaje mis-reservas__vacio">
          <p>
            {pestania === 'proximas'
              ? 'No tenés reservas próximas.'
              : 'Todavía no tenés reservas pasadas ni canceladas.'}
          </p>
          {pestania === 'proximas' && (
            <Link to="/canchas" className="boton boton-verde">Reservar una cancha</Link>
          )}
        </div>
      )}

      <div className="mis-reservas__lista">
        {lista.map((reserva) => {
          const estado = estadoDe(reserva);

          return (
            <CardReserva
              key={reserva._id}
              reserva={reserva}
              estado={estado}
              mostrarCancelar={estado === 'confirmada'}
              puedeCancelar={minutosHasta(reserva.fecha, reserva.hora) >= 120}
              cancelando={cancelandoId === reserva._id}
              onCancelar={() => cancelar(reserva)}
            />
          );
        })}
      </div>
    </section>
  );
};

export default MisReservas;
