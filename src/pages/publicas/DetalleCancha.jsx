import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router';
import { FaArrowLeft, FaLeaf, FaUsers, FaRegClock } from 'react-icons/fa';
import api from '../../helpers/api';
import { alerta } from '../../helpers/alertas';
import { useAuth } from '../../context/AuthContext';
import { formatearPrecio, formatearFecha } from '../../helpers/formatos';
import { fechaHoy, sumarDias } from '../../helpers/fechas';
import { nombreTipo, maxJugadores, nombreSuperficie } from '../../helpers/canchas';
import SelectorTurnos from '../../components/canchas/SelectorTurnos';
import './DetalleCancha.css';

const DetalleCancha = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { autenticado } = useAuth();

  const [cancha, setCancha] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [fecha, setFecha] = useState(fechaHoy());
  const [turnos, setTurnos] = useState([]);
  const [cargandoTurnos, setCargandoTurnos] = useState(true);
  const [errorTurnos, setErrorTurnos] = useState('');
  const [turnoElegido, setTurnoElegido] = useState('');
  const [recarga, setRecarga] = useState(0);
  const [reservando, setReservando] = useState(false);

  useEffect(() => {
    const obtenerCancha = async () => {
      try {
        const { data } = await api.get(`/canchas/${id}`);
        setCancha(data);
      } catch (error) {
        setError(error.mensaje);
      } finally {
        setCargando(false);
      }
    };

    obtenerCancha();
  }, [id]);

  useEffect(() => {
    const obtenerTurnos = async () => {
      try {
        const { data } = await api.get(`/reservas/disponibilidad/${id}`, { params: { fecha } });
        setTurnos(data.turnos);
      } catch (error) {
        setTurnos([]);
        setErrorTurnos(error.mensaje);
      } finally {
        setCargandoTurnos(false);
      }
    };

    obtenerTurnos();
  }, [id, fecha, recarga]);

  const cambiarFecha = (e) => {
    if (!e.target.value) return;
    setFecha(e.target.value);
    setTurnoElegido('');
    setErrorTurnos('');
    setCargandoTurnos(true);
  };

  const reservar = async () => {
    if (!autenticado) {
      const resultado = await alerta.fire({
        icon: 'info',
        title: 'Iniciá sesión para reservar',
        text: 'Necesitás una cuenta para reservar un turno.',
        showCancelButton: true,
        confirmButtonText: 'Iniciar sesión',
        cancelButtonText: 'Cancelar'
      });

      if (resultado.isConfirmed) {
        navigate('/login', { state: { from: location } });
      }

      return;
    }

    const confirmacion = await alerta.fire({
      icon: 'question',
      title: '¿Confirmás tu reserva?',
      html: `<b>${cancha.nombre}</b><br>${formatearFecha(fecha)} a las ${turnoElegido} hs<br>Total: ${formatearPrecio(cancha.precioHora)}`,
      showCancelButton: true,
      confirmButtonText: 'Sí, reservar',
      cancelButtonText: 'Cancelar'
    });

    if (!confirmacion.isConfirmed) return;

    setReservando(true);

    try {
      await api.post('/reservas', { cancha: id, fecha, hora: turnoElegido });

      await alerta.fire({
        icon: 'success',
        title: '¡Reserva confirmada!',
        text: `Te esperamos el ${formatearFecha(fecha)} a las ${turnoElegido} hs.`
      });

      navigate('/mis-reservas');
    } catch (error) {
      alerta.fire({
        icon: 'error',
        title: 'No pudimos reservar',
        text: error.mensaje
      });

      setTurnoElegido('');
      setCargandoTurnos(true);
      setRecarga((valor) => valor + 1);
    } finally {
      setReservando(false);
    }
  };

  if (cargando) {
    return (
      <section className="contenedor">
        <div className="cargando" />
      </section>
    );
  }

  if (error) {
    return (
      <section className="contenedor">
        <p className="mensaje mensaje-error">{error}</p>
        <Link to="/canchas" className="boton boton-borde">Volver a canchas</Link>
      </section>
    );
  }

  return (
    <section className="contenedor">
      <Link to="/canchas" className="detalle__volver">
        <FaArrowLeft />
        Volver
      </Link>

      <h1 className="detalle__titulo">Reservar {cancha.nombre}</h1>

      <div className="detalle__grilla">
        <article className="detalle__tarjeta">
          <img src={cancha.imagen} alt={cancha.nombre} className="detalle__imagen" />
          <h2 className="detalle__nombre">{cancha.nombre}</h2>
          <p className="detalle__tipo">{nombreTipo(cancha.tipo)}</p>
          <p className="detalle__dato">
            <FaLeaf />
            {nombreSuperficie(cancha.superficie)} · {cancha.techada ? 'Techada' : 'Al aire libre'}
          </p>
          <p className="detalle__dato">
            <FaUsers />
            Máx. {maxJugadores(cancha.tipo)} jugadores
          </p>
          <p className="detalle__dato">
            <FaRegClock />
            {cancha.apertura} a {cancha.cierre} hs
          </p>
          <p className="detalle__precio">{formatearPrecio(cancha.precioHora)} / hora</p>
          <p className="detalle__descripcion">{cancha.descripcion}</p>
        </article>

        <div className="detalle__tarjeta">
          <label htmlFor="fecha" className="detalle__etiqueta">Elegí la fecha</label>
          <input
            id="fecha"
            type="date"
            className="detalle__fecha"
            value={fecha}
            min={fechaHoy()}
            max={sumarDias(fechaHoy(), 30)}
            onChange={cambiarFecha}
          />
          <p className="detalle__ayuda">Podés reservar hasta 30 días antes.</p>

          <p className="detalle__etiqueta">Seleccioná un horario</p>

          {errorTurnos ? (
            <p className="mensaje mensaje-error">{errorTurnos}</p>
          ) : (
            <SelectorTurnos
              turnos={turnos}
              turnoElegido={turnoElegido}
              onElegir={setTurnoElegido}
              cargando={cargandoTurnos}
            />
          )}

          <p className="detalle__elegido">
            {turnoElegido
              ? <>Turno elegido: <b>{formatearFecha(fecha)} a las {turnoElegido} hs</b></>
              : 'Elegí un horario libre.'}
          </p>

          <button
            type="button"
            className="boton boton-verde boton-ancho detalle__reservar"
            disabled={!turnoElegido || reservando}
            onClick={reservar}
          >
            {reservando ? 'Reservando...' : 'Confirmar reserva'}
          </button>
        </div>
      </div>
    </section>
  );
};

export default DetalleCancha;
