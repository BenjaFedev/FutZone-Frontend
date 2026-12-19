import { useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';
import { formatearFecha } from '../../helpers/formatos';
import { minutosHasta } from '../../helpers/fechas';
import './ModalUsuario.css';

const estadoDe = (reserva) => {
  if (reserva.estado === 'cancelada') return { texto: 'Cancelada', clase: 'pastilla--roja' };
  if (minutosHasta(reserva.fecha, reserva.hora) <= 0) return { texto: 'Jugada', clase: 'pastilla--gris' };
  return { texto: 'Confirmada', clase: 'pastilla--verde' };
};

const ModalUsuario = ({ detalle, cargando, onCerrar }) => {
  useEffect(() => {
    const cerrarConEscape = (e) => {
      if (e.key === 'Escape') onCerrar();
    };

    document.addEventListener('keydown', cerrarConEscape);
    return () => document.removeEventListener('keydown', cerrarConEscape);
  }, [onCerrar]);

  const usuario = detalle?.usuario;
  const reservas = detalle?.reservas || [];

  return (
    <div className="modal-usuario" role="dialog" aria-modal="true" aria-label="Detalle del usuario" onClick={onCerrar}>
      <div className="modal-usuario__caja" onClick={(e) => e.stopPropagation()}>
        <div className="modal-usuario__encabezado">
          <h2 className="modal-usuario__titulo">
            {usuario ? `${usuario.nombre} ${usuario.apellido}` : 'Usuario'}
          </h2>
          <button type="button" className="admin-accion modal-usuario__cerrar" aria-label="Cerrar" onClick={onCerrar}>
            <FaTimes />
          </button>
        </div>

        {cargando && <div className="cargando" />}

        {!cargando && usuario && (
          <>
            <dl className="modal-usuario__datos">
              <div className="modal-usuario__dato-ancho">
                <dt>Email</dt>
                <dd>{usuario.email}</dd>
              </div>
              <div>
                <dt>Teléfono</dt>
                <dd>{usuario.telefono || '—'}</dd>
              </div>
              <div>
                <dt>Rol</dt>
                <dd>{usuario.rol === 'admin' ? 'Administrador' : 'Cliente'}</dd>
              </div>
              <div>
                <dt>Estado</dt>
                <dd>
                  <span className={`pastilla ${usuario.activo ? 'pastilla--verde' : 'pastilla--roja'}`}>
                    {usuario.activo ? 'Activo' : 'Suspendido'}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Alta</dt>
                <dd>{usuario.createdAt ? new Date(usuario.createdAt).toLocaleDateString('es-AR') : '—'}</dd>
              </div>
              <div>
                <dt>Reservas</dt>
                <dd>{reservas.length}</dd>
              </div>
            </dl>

            <h3 className="modal-usuario__subtitulo">Historial de reservas</h3>

            {reservas.length === 0 ? (
              <p className="mensaje">Todavía no hizo reservas.</p>
            ) : (
              <ul className="modal-usuario__reservas">
                {reservas.map((reserva) => {
                  const estado = estadoDe(reserva);

                  return (
                    <li key={reserva._id}>
                      <div>
                        <b>{formatearFecha(reserva.fecha)} · {reserva.hora} hs</b>
                        <span>{reserva.cancha?.nombre || 'Cancha eliminada'}</span>
                      </div>
                      <span className={`pastilla ${estado.clase}`}>{estado.texto}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ModalUsuario;