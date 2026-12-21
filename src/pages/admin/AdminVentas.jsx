import { useCallback, useEffect, useState } from 'react';
import api from '../../helpers/api';
import './AdminVentas.css';

const estados = [
  { valor: '', nombre: 'Todos los estados' },
  { valor: 'pendiente', nombre: 'Pendiente' },
  { valor: 'aprobado', nombre: 'Aprobado' },
  { valor: 'rechazado', nombre: 'Rechazado' },
  { valor: 'cancelado', nombre: 'Cancelado' }
];

const formatearPrecio = (precio) =>
  Number(precio || 0).toLocaleString('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  });

const formatearFecha = (fecha) => {
  const valor = new Date(fecha);

  if (Number.isNaN(valor.getTime())) return 'Fecha no disponible';

  return valor.toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const obtenerNombreCliente = (usuario) => {
  if (!usuario) return 'Usuario no disponible';

  const nombreCompleto =
    `${usuario.nombre || ''} ${usuario.apellido || ''}`.trim();

  return nombreCompleto || usuario.email || 'Usuario no disponible';
};

const AdminVentas = () => {
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);

  const [filtros, setFiltros] = useState({
    estado: '',
    desde: '',
    hasta: ''
  });

  const cargarVentas = useCallback(async (filtrosAplicados = {}) => {
    try {
      setCargando(true);
      setError('');

      const params = {};

      if (filtrosAplicados.estado) {
        params.estado = filtrosAplicados.estado;
      }

      if (filtrosAplicados.desde) {
        params.desde = filtrosAplicados.desde;
      }

      if (filtrosAplicados.hasta) {
        params.hasta = filtrosAplicados.hasta;
      }

      const respuesta = await api.get('/ordenes', { params });
      setOrdenes(respuesta.data.ordenes || []);
    } catch (error) {
      setError(error.mensaje || 'No se pudieron cargar las ventas.');
      setOrdenes([]);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarVentas();
  }, [cargarVentas]);

  useEffect(() => {
    if (!ordenSeleccionada) return undefined;

    const cerrarConEscape = (evento) => {
      if (evento.key === 'Escape') setOrdenSeleccionada(null);
    };

    window.addEventListener('keydown', cerrarConEscape);
    return () => window.removeEventListener('keydown', cerrarConEscape);
  }, [ordenSeleccionada]);

  const manejarCambioFiltro = (evento) => {
    const { name, value } = evento.target;

    setFiltros((actuales) => ({
      ...actuales,
      [name]: value
    }));
  };

  const aplicarFiltros = (evento) => {
    evento.preventDefault();
    cargarVentas(filtros);
  };

  const limpiarFiltros = () => {
    const vacios = { estado: '', desde: '', hasta: '' };
    setFiltros(vacios);
    cargarVentas(vacios);
  };

  const claseEstado = (estado) => {
    switch (estado) {
      case 'aprobado':
        return 'ventas-estado--aprobado';
      case 'pendiente':
        return 'ventas-estado--pendiente';
      case 'rechazado':
        return 'ventas-estado--rechazado';
      case 'cancelado':
        return 'ventas-estado--cancelado';
      default:
        return 'ventas-estado--otro';
    }
  };

  const nombreEstado = (estado) =>
    estados.find((item) => item.valor === estado)?.nombre || 'Desconocido';

  const cerrarDetalle = () => setOrdenSeleccionada(null);

  return (
    <main className="admin-ventas">
      <div className="admin-ventas__contenedor">
        <header className="admin-ventas__encabezado">
          <div>
            <span className="admin-ventas__eyebrow">Panel administrador</span>
            <h1>Ventas</h1>
            <p>Consultá órdenes, estados y detalles de compra.</p>
          </div>

          <div className="admin-ventas__contador">
            <span>Órdenes encontradas</span>
            <strong>{ordenes.length}</strong>
          </div>
        </header>

        <form className="ventas-filtros" onSubmit={aplicarFiltros}>
          <label className="ventas-campo">
            <span>Estado</span>
            <select
              name="estado"
              value={filtros.estado}
              onChange={manejarCambioFiltro}
            >
              {estados.map((estado) => (
                <option key={estado.valor} value={estado.valor}>
                  {estado.nombre}
                </option>
              ))}
            </select>
          </label>

          <label className="ventas-campo">
            <span>Desde</span>
            <input
              type="date"
              name="desde"
              value={filtros.desde}
              onChange={manejarCambioFiltro}
            />
          </label>

          <label className="ventas-campo">
            <span>Hasta</span>
            <input
              type="date"
              name="hasta"
              value={filtros.hasta}
              onChange={manejarCambioFiltro}
            />
          </label>

          <div className="ventas-filtros__acciones">
            <button
              className="ventas-boton ventas-boton--verde"
              type="submit"
              disabled={cargando}
            >
              Filtrar
            </button>
            <button
              className="ventas-boton ventas-boton--borde"
              type="button"
              onClick={limpiarFiltros}
              disabled={cargando}
            >
              Limpiar
            </button>
          </div>
        </form>

        {error && (
          <div className="ventas-mensaje ventas-mensaje--error" role="alert">
            {error}
          </div>
        )}

        {cargando ? (
          <div className="ventas-estado" role="status">
            <span className="ventas-spinner" aria-hidden="true" />
            <p>Cargando ventas...</p>
          </div>
        ) : ordenes.length === 0 ? (
          <div className="ventas-estado ventas-estado--vacio">
            <h2>No se encontraron ventas</h2>
            <p>Probá cambiar los filtros para ver otras órdenes.</p>
          </div>
        ) : (
          <div className="ventas-tabla-contenedor">
            <table className="ventas-tabla">
              <thead>
                <tr>
                  <th>Orden</th>
                  <th>Cliente</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Total</th>
                  <th>Detalle</th>
                </tr>
              </thead>

              <tbody>
                {ordenes.map((orden) => (
                  <tr key={orden._id}>
                    <td>
                      <span className="ventas-id">
                        #{String(orden._id).slice(-8)}
                      </span>
                    </td>
                    <td>
                      <div className="ventas-cliente">
                        <strong>{obtenerNombreCliente(orden.usuario)}</strong>
                        <span>{orden.usuario?.email || 'Sin email'}</span>
                      </div>
                    </td>
                    <td>{formatearFecha(orden.createdAt)}</td>
                    <td>
                      <span
                        className={`ventas-estado-chip ${claseEstado(orden.estado)}`}
                      >
                        {nombreEstado(orden.estado)}
                      </span>
                    </td>
                    <td className="ventas-total">
                      {formatearPrecio(orden.montoTotal)}
                    </td>
                    <td>
                      <button
                        className="ventas-boton ventas-boton--detalle"
                        type="button"
                        onClick={() => setOrdenSeleccionada(orden)}
                      >
                        Ver detalle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {ordenSeleccionada && (
        <div
          className="ventas-modal-fondo"
          onMouseDown={(evento) => {
            if (evento.target === evento.currentTarget) cerrarDetalle();
          }}
        >
          <section
            className="ventas-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ventas-modal-titulo"
          >
            <header className="ventas-modal__encabezado">
              <div>
                <span className="admin-ventas__eyebrow">Orden</span>
                <h2 id="ventas-modal-titulo">
                  Detalle #{String(ordenSeleccionada._id).slice(-8)}
                </h2>
              </div>
              <button
                className="ventas-modal__cerrar"
                type="button"
                onClick={cerrarDetalle}
                aria-label="Cerrar detalle"
              >
                ×
              </button>
            </header>

            <div className="ventas-modal__cuerpo">
              <div className="ventas-detalle-datos">
                <div>
                  <span>Cliente</span>
                  <strong>{obtenerNombreCliente(ordenSeleccionada.usuario)}</strong>
                </div>
                <div>
                  <span>Correo</span>
                  <strong>
                    {ordenSeleccionada.usuario?.email || 'No disponible'}
                  </strong>
                </div>
                <div>
                  <span>Fecha</span>
                  <strong>{formatearFecha(ordenSeleccionada.createdAt)}</strong>
                </div>
                <div>
                  <span>Estado</span>
                  <strong
                    className={`ventas-estado-chip ${claseEstado(ordenSeleccionada.estado)}`}
                  >
                    {nombreEstado(ordenSeleccionada.estado)}
                  </strong>
                </div>
              </div>

              <div className="ventas-modal__productos">
                <h3>Productos vendidos</h3>

                <div className="ventas-modal__tabla-contenedor">
                  <table className="ventas-tabla ventas-tabla--detalle">
                    <thead>
                      <tr>
                        <th>Producto</th>
                        <th>Cantidad</th>
                        <th>Precio unitario</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(ordenSeleccionada.items || []).map((item, indice) => (
                        <tr key={item._id || item.producto || indice}>
                          <td>
                            {item.nombre}
                            {item.talle ? ` (Talle ${item.talle})` : ''}
                          </td>
                          <td>{item.cantidad}</td>
                          <td>{formatearPrecio(item.precioUnitario)}</td>
                          <td>
                            {formatearPrecio(
                              item.precioUnitario * item.cantidad
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="ventas-modal__total">
                <span>Total de la orden</span>
                <strong>{formatearPrecio(ordenSeleccionada.montoTotal)}</strong>
              </div>
            </div>

            <footer className="ventas-modal__pie">
              <button
                className="ventas-boton ventas-boton--borde"
                type="button"
                onClick={cerrarDetalle}
              >
                Cerrar
              </button>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
};

export default AdminVentas;