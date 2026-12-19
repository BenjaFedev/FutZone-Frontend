import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { FaCalendarDay, FaCalendarAlt, FaFutbol, FaUsers, FaReceipt, FaDollarSign } from 'react-icons/fa';
import api from '../../helpers/api';
import { fechaHoy } from '../../helpers/fechas';
import { formatearFecha, formatearPrecio } from '../../helpers/formatos';
import './AdminResumen.css';

const AdminResumen = () => {
  const [resumen, setResumen] = useState(null);
  const [reservasHoy, setReservasHoy] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const hoy = fechaHoy();

  useEffect(() => {
    const obtenerDatos = async () => {
      try {
        const [respuestaResumen, respuestaReservas] = await Promise.all([
          api.get('/admin/resumen'),
          api.get('/reservas', { params: { fecha: hoy, estado: 'confirmada' } })
        ]);

        setResumen(respuestaResumen.data);
        setReservasHoy(respuestaReservas.data);
      } catch (error) {
        setError(error.mensaje);
      } finally {
        setCargando(false);
      }
    };

    obtenerDatos();
  }, [hoy]);

  const tarjetas = resumen ? [
    { titulo: 'Reservas de hoy', valor: resumen.reservasHoy, icono: <FaCalendarDay /> },
    { titulo: 'Reservas próximas', valor: resumen.reservasProximas, icono: <FaCalendarAlt /> },
    { titulo: 'Canchas activas', valor: resumen.canchasActivas, icono: <FaFutbol /> },
    { titulo: 'Clientes', valor: resumen.clientes, icono: <FaUsers /> },
    { titulo: 'Ventas aprobadas', valor: resumen.cantidadVentas, icono: <FaReceipt /> },
    { titulo: 'Total vendido', valor: formatearPrecio(resumen.totalVentas), icono: <FaDollarSign /> }
  ] : [];

  return (
    <>
      <div className="admin-encabezado">
        <div>
          <h1 className="admin-titulo">Panel admin</h1>
          <p className="admin-subtitulo">Resumen del complejo al {formatearFecha(hoy)}</p>
        </div>
      </div>

      {cargando && <div className="cargando" />}

      {error && <p className="mensaje mensaje-error">{error}</p>}

      {!cargando && !error && (
        <>
          <div className="resumen__tarjetas">
            {tarjetas.map((tarjeta) => (
              <article key={tarjeta.titulo} className="resumen__tarjeta">
                <span className="resumen__icono">{tarjeta.icono}</span>
                <div>
                  <p className="resumen__titulo">{tarjeta.titulo}</p>
                  <p className="resumen__valor">{tarjeta.valor}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="admin-panel">
            <div className="resumen__panel-encabezado">
              <h2 className="resumen__panel-titulo">Reservas de hoy</h2>
              <Link to="/admin/reservas" className="resumen__enlace">Ver todas</Link>
            </div>

            {reservasHoy.length === 0 ? (
              <p className="mensaje">No hay reservas para hoy.</p>
            ) : (
              <div className="admin-tabla-contenedor">
                <table className="admin-tabla">
                  <thead>
                    <tr>
                      <th>Hora</th>
                      <th>Cancha</th>
                      <th>Cliente</th>
                      <th>Teléfono</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservasHoy.map((reserva) => (
                      <tr key={reserva._id}>
                        <td data-label="Hora" className="admin-tabla__principal"><b>{reserva.hora} hs</b></td>
                        <td data-label="Cancha">{reserva.cancha?.nombre || 'Cancha eliminada'}</td>
                        <td data-label="Cliente">
                          {reserva.usuario
                            ? `${reserva.usuario.nombre} ${reserva.usuario.apellido}`
                            : 'Usuario eliminado'}
                        </td>
                        <td data-label="Teléfono">{reserva.usuario?.telefono || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
};

export default AdminResumen;
