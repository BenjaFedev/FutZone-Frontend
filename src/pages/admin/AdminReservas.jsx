import { useEffect, useState } from 'react';
import api from '../../helpers/api';
import { alerta } from '../../helpers/alertas';
import { formatearFecha, formatearPrecio } from '../../helpers/formatos';
import { minutosHasta } from '../../helpers/fechas';
import './AdminReservas.css';

const filtrosVacios = { fecha: '', cancha: '', estado: '' };

const estadoDe = (reserva) => {
  if (reserva.estado === 'cancelada') return { texto: 'Cancelada', clase: 'pastilla--roja' };
  if (minutosHasta(reserva.fecha, reserva.hora) <= 0) return { texto: 'Jugada', clase: 'pastilla--gris' };
  return { texto: 'Confirmada', clase: 'pastilla--verde' };
};

const AdminReservas = () => {
  const [reservas, setReservas] = useState([]);
  const [canchas, setCanchas] = useState([]);
  const [filtros, setFiltros] = useState(filtrosVacios);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [cancelandoId, setCancelandoId] = useState('');

  useEffect(() => {
    const obtenerCanchas = async () => {
      try {
        const { data } = await api.get('/canchas/admin');
        setCanchas(data);
      } catch {
        setCanchas([]);
      }
    };

    obtenerCanchas();
  }, []);

  useEffect(() => {
    const obtenerReservas = async () => {
      try {
        const params = Object.fromEntries(Object.entries(filtros).filter(([, valor]) => valor));
        const { data } = await api.get('/reservas', { params });
        setReservas(data);
        setError('');
      } catch (error) {
        setError(error.mensaje);
      } finally {
        setCargando(false);
      }
    };

    obtenerReservas();
  }, [filtros]);

  const cambiarFiltro = (e) => {
    setCargando(true);
    setFiltros((actuales) => ({ ...actuales, [e.target.name]: e.target.value }));
  };

  const limpiarFiltros = () => {
    setCargando(true);
    setFiltros(filtrosVacios);
  };

  const cancelar = async (reserva) => {
    const cliente = reserva.usuario ? `${reserva.usuario.nombre} ${reserva.usuario.apellido}` : 'el cliente';

    const confirmacion = await alerta.fire({
      icon: 'warning',
      title: '¿Cancelar esta reserva?',
      html: `<b>${reserva.cancha?.nombre || 'Cancha'}</b><br>${formatearFecha(reserva.fecha)} a las ${reserva.hora} hs<br>Reservada por ${cliente}`,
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

      alerta.fire({ icon: 'success', title: 'Reserva cancelada', text: 'El turno quedó libre.' });
    } catch (error) {
      alerta.fire({ icon: 'error', title: 'No pudimos cancelar', text: error.mensaje });
    } finally {
      setCancelandoId('');
    }
  };

  const hayFiltros = Object.values(filtros).some((valor) => valor);
  const confirmadas = reservas.filter((reserva) => estadoDe(reserva).texto === 'Confirmada').length;

  return (
    <>
      <div className="admin-encabezado">
        <div>
          <h1 className="admin-titulo">Reservas</h1>
          <p className="admin-subtitulo">Todas las reservas del complejo</p>
        </div>
      </div>

      <div className="admin-panel">
        <div className="admin-filtros">
          <div className="admin-campo">
            <label htmlFor="filtro-fecha">Fecha</label>
            <input id="filtro-fecha" type="date" name="fecha" value={filtros.fecha} onChange={cambiarFiltro} />
          </div>

          <div className="admin-campo">
            <label htmlFor="filtro-cancha">Cancha</label>
            <select id="filtro-cancha" name="cancha" value={filtros.cancha} onChange={cambiarFiltro}>
              <option value="">Todas las canchas</option>
              {canchas.map((cancha) => (
                <option key={cancha._id} value={cancha._id}>{cancha.nombre}</option>
              ))}
            </select>
          </div>

          <div className="admin-campo">
            <label htmlFor="filtro-estado">Estado</label>
            <select id="filtro-estado" name="estado" value={filtros.estado} onChange={cambiarFiltro}>
              <option value="">Todos los estados</option>
              <option value="confirmada">Confirmadas</option>
              <option value="cancelada">Canceladas</option>
            </select>
          </div>

          <button
            type="button"
            className="boton boton-borde reservas-admin__limpiar"
            disabled={!hayFiltros}
            onClick={limpiarFiltros}
          >
            Limpiar filtros
          </button>
        </div>

        {cargando && <div className="cargando" />}

        {!cargando && error && <p className="mensaje mensaje-error">{error}</p>}

        {!cargando && !error && reservas.length === 0 && (
          <p className="mensaje">
            {hayFiltros ? 'No hay reservas con esos filtros.' : 'Todavía no hay reservas.'}
          </p>
        )}

        {!cargando && !error && reservas.length > 0 && (
          <>
            <p className="admin-contador">
              <b>{reservas.length}</b> {reservas.length === 1 ? 'reserva' : 'reservas'} · <b>{confirmadas}</b> por jugarse
            </p>

            <div className="admin-tabla-contenedor">
              <table className="admin-tabla">
                <thead>
                  <tr>
                    <th>Turno</th>
                    <th>Cancha</th>
                    <th>Cliente</th>
                    <th>Precio</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {reservas.map((reserva) => {
                    const estado = estadoDe(reserva);

                    return (
                      <tr key={reserva._id}>
                        <td data-label="Turno" className="admin-tabla__principal">
                          <b>{formatearFecha(reserva.fecha)}</b>
                          <span className="admin-tabla__secundario">{reserva.hora} hs</span>
                        </td>
                        <td data-label="Cancha">{reserva.cancha?.nombre || 'Cancha eliminada'}</td>
                        <td data-label="Cliente" className="admin-tabla__flexible">
                          <span>
                            {reserva.usuario ? `${reserva.usuario.nombre} ${reserva.usuario.apellido}` : 'Usuario eliminado'}
                            {reserva.usuario?.email && (
                              <span className="admin-tabla__secundario">{reserva.usuario.email}</span>
                            )}
                            {reserva.usuario?.telefono && (
                              <span className="admin-tabla__secundario">Tel. {reserva.usuario.telefono}</span>
                            )}
                          </span>
                        </td>
                        <td data-label="Precio">{formatearPrecio(reserva.precio)}</td>
                        <td data-label="Estado">
                          <div className="reservas-admin__estado">
                            <span className={`pastilla ${estado.clase}`}>{estado.texto}</span>
                            {estado.texto === 'Confirmada' && (
                              <button
                                type="button"
                                className="boton boton-peligro reservas-admin__cancelar"
                                disabled={cancelandoId === reserva._id}
                                onClick={() => cancelar(reserva)}
                              >
                                {cancelandoId === reserva._id ? 'Cancelando...' : 'Cancelar'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default AdminReservas;