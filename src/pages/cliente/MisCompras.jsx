
import { useEffect, useState } from 'react';
import api from '../../helpers/api';
import './MisCompras.css';

const MisCompras = () => {
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [ordenExpandida, setOrdenExpandida] = useState(null);

  useEffect(() => {
    const cargarCompras = async () => {
      try {
        setCargando(true);
        setError('');

        const respuesta = await api.get('/ordenes/mias');

        const datos = respuesta.data;
        const lista = Array.isArray(datos)
          ? datos
          : Array.isArray(datos.ordenes)
            ? datos.ordenes
            : Array.isArray(datos.compras)
              ? datos.compras
              : [];

        setOrdenes(lista);
      } catch (err) {
        console.error('Error al cargar Mis Compras:', err);
        setError(
          err.response?.data?.mensaje ||
          err.response?.data?.message ||
          'No se pudieron cargar tus compras.'
        );
      } finally {
        setCargando(false);
      }
    };

    cargarCompras();
  }, []);

  const formatearPrecio = (precio) =>
    Number(precio || 0).toLocaleString('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 2
    });

  const formatearFecha = (fecha) => {
    if (!fecha) return 'Fecha no disponible';

    const fechaValida = new Date(fecha);

    if (Number.isNaN(fechaValida.getTime())) {
      return 'Fecha no disponible';
    }

    return fechaValida.toLocaleString('es-AR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const configuracionEstado = (estado) => {
    switch (String(estado || '').toLowerCase()) {
      case 'aprobado':
      case 'approved':
        return {
          clase: 'compra-estado--aprobado',
          icono: '✓',
          texto: 'Pago aprobado'
        };

      case 'pendiente':
      case 'pending':
        return {
          clase: 'compra-estado--pendiente',
          icono: '◷',
          texto: 'Pago pendiente'
        };

      case 'rechazado':
      case 'rejected':
        return {
          clase: 'compra-estado--rechazado',
          icono: '!',
          texto: 'Pago rechazado'
        };

      case 'cancelado':
      case 'cancelled':
      case 'canceled':
        return {
          clase: 'compra-estado--cancelado',
          icono: '×',
          texto: 'Compra cancelada'
        };

      default:
        return {
          clase: 'compra-estado--desconocido',
          icono: '•',
          texto: estado || 'Sin estado'
        };
    }
  };

  const totalUnidades = ordenes.reduce(
    (total, orden) =>
      total +
      (Array.isArray(orden.items)
        ? orden.items.reduce(
            (subtotal, item) =>
              subtotal + Number(item.cantidad || 0),
            0
          )
        : 0),
    0
  );

  const comprasAprobadas = ordenes.filter(
    (orden) =>
      ['aprobado', 'approved'].includes(
        String(orden.estado || '').toLowerCase()
      )
  ).length;

  const totalGastado = ordenes
    .filter((orden) =>
      ['aprobado', 'approved'].includes(
        String(orden.estado || '').toLowerCase()
      )
    )
    .reduce(
      (total, orden) => total + Number(orden.montoTotal || 0),
      0
    );

  if (cargando) {
    return (
      <section className="mis-compras-page">
        <div className="mis-compras-contenedor">
          <div className="compras-cargando">
            <div className="compras-cargando__pelota">⚽</div>
            <div className="compras-cargando__spinner" />
            <h2>Preparando tu historial</h2>
            <p>Estamos buscando tus compras...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mis-compras-page">
      <div className="mis-compras-contenedor">
        <header className="compras-hero">
          <div className="compras-hero__contenido">
            <span className="compras-etiqueta">
              <span className="compras-etiqueta__punto" />
              TU HISTORIAL DEPORTIVO
            </span>

            <h1>
              Mis <span>compras</span>
            </h1>

            <p>
              Todo lo que necesitás para tu próximo partido,
              reunido en un solo lugar.
            </p>

            <div className="compras-hero__acciones">
              <a
                href="/tienda"
                className="compras-boton compras-boton--verde"
              >
                + Seguir comprando
              </a>

              <span className="compras-hero__nota">
                <span>⚽</span> Equipate. Jugá. Ganá.
              </span>
            </div>
          </div>

          <div className="compras-hero__grafico" aria-hidden="true">
            <div className="compras-hero__circulo compras-hero__circulo--uno" />
            <div className="compras-hero__circulo compras-hero__circulo--dos" />
            <div className="compras-hero__pelota">⚽</div>
            <span className="compras-hero__grafico-texto">FUTZONE</span>
          </div>
        </header>

        {error && (
          <div className="compras-mensaje compras-mensaje--error">
            <span className="compras-mensaje__icono">!</span>
            <div>
              <strong>No pudimos cargar tus compras</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        <div className="compras-estadisticas">
          <article className="compras-stat">
            <div className="compras-stat__icono">▤</div>
            <div>
              <span>Órdenes realizadas</span>
              <strong>{ordenes.length}</strong>
              <small>Tu historial en FutZone</small>
            </div>
          </article>

          <article className="compras-stat">
            <div className="compras-stat__icono">⚽</div>
            <div>
              <span>Productos comprados</span>
              <strong>{totalUnidades}</strong>
              <small>Unidades en tus órdenes</small>
            </div>
          </article>

          <article className="compras-stat compras-stat--destacado">
            <div className="compras-stat__icono">✓</div>
            <div>
              <span>Compras aprobadas</span>
              <strong>{comprasAprobadas}</strong>
              <small>Pagos confirmados</small>
            </div>
          </article>

          <article className="compras-stat compras-stat--total">
            <div className="compras-stat__icono">$</div>
            <div>
              <span>Total confirmado</span>
              <strong>{formatearPrecio(totalGastado)}</strong>
              <small>Solo compras aprobadas</small>
            </div>
          </article>
        </div>

        <div className="compras-seccion-encabezado">
          <div>
            <span className="compras-seccion-encabezado__eyebrow">
              ACTIVIDAD DE TU CUENTA
            </span>
            <h2>Tu historial de compras</h2>
            <p>Consultá tus pedidos, pagos y productos.</p>
          </div>

          <span className="compras-contador">
            {ordenes.length} {ordenes.length === 1 ? 'orden' : 'órdenes'}
          </span>
        </div>

        {ordenes.length === 0 ? (
          <div className="compras-vacio">
            <div className="compras-vacio__ilustracion">
              <div className="compras-vacio__circulo">
                <span>🛒</span>
              </div>
              <span className="compras-vacio__destello compras-vacio__destello--uno" />
              <span className="compras-vacio__destello compras-vacio__destello--dos" />
            </div>

            <span className="compras-etiqueta">
              TODAVÍA NO HAY MOVIMIENTO
            </span>

            <h2>Tu próximo fichaje empieza acá</h2>

            <p>
              Todavía no tenés compras registradas.
              Explorá nuestra tienda y encontrá todo para tu próximo partido.
            </p>

            <a
              href="/tienda"
              className="compras-boton compras-boton--verde"
            >
              Explorar tienda <span>→</span>
            </a>
          </div>
        ) : (
          <div className="compras-lista">
            {ordenes.map((orden, index) => {
              const id = orden._id || orden.id || index;
              const items = Array.isArray(orden.items) ? orden.items : [];
              const unidades = items.reduce(
                (total, item) =>
                  total + Number(item.cantidad || 0),
                0
              );

              const expandida = ordenExpandida === id;
              const estado = configuracionEstado(orden.estado);

              return (
                <article
                  key={id}
                  className={`compra-card ${
                    expandida ? 'compra-card--expandida' : ''
                  }`}
                  style={{ '--compra-index': index }}
                >
                  <div className="compra-card__acento" />

                  <div className="compra-card__encabezado">
                    <div className="compra-card__identidad">
                      <div className="compra-card__icono">▤</div>

                      <div>
                        <span className="compra-card__referencia">
                          ORDEN DE COMPRA
                        </span>

                        <h3>Compra #{String(id).slice(-8)}</h3>

                        <span className="compra-card__fecha">
                          ◷ {formatearFecha(orden.createdAt)}
                        </span>
                      </div>
                    </div>

                    <span className={`compra-estado ${estado.clase}`}>
                      <span className="compra-estado__icono">
                        {estado.icono}
                      </span>
                      {estado.texto}
                    </span>
                  </div>

                  <div className="compra-card__resumen">
                    <div className="compra-card__dato">
                      <span>Productos</span>
                      <strong>{unidades} unidades</strong>
                    </div>

                    <div className="compra-card__dato">
                      <span>Estado del pedido</span>
                      <strong>{orden.estado || 'Sin estado'}</strong>
                    </div>

                    <div className="compra-card__total">
                      <span>Total de la compra</span>
                      <strong>{formatearPrecio(orden.montoTotal)}</strong>
                    </div>
                  </div>

                  <div className="compra-card__pie">
                    <span className="compra-card__pie-nota">
                      {expandida
                        ? 'Estás viendo los productos de esta orden'
                        : 'Consultá los productos incluidos en tu pedido'}
                    </span>

                    <button
                      type="button"
                      className={`compras-boton compras-boton--detalle ${
                        expandida ? 'compras-boton--cerrar' : ''
                      }`}
                      onClick={() =>
                        setOrdenExpandida(expandida ? null : id)
                      }
                      aria-expanded={expandida}
                    >
                      {expandida ? 'Ocultar detalle' : 'Ver detalle'}

                      <span className="compras-boton__flecha">
                        {expandida ? '↑' : '↓'}
                      </span>
                    </button>
                  </div>

                  {expandida && (
                    <div className="compra-detalle">
                      <div className="compra-detalle__encabezado">
                        <div>
                          <span className="compras-etiqueta">
                            RESUMEN DEL PEDIDO
                          </span>
                          <h4>Productos de tu compra</h4>
                        </div>

                        <span className="compra-detalle__cantidad">
                          {items.length}{' '}
                          {items.length === 1 ? 'producto' : 'productos'}
                        </span>
                      </div>

                      {items.length === 0 ? (
                        <p>No hay productos detallados en esta orden.</p>
                      ) : (
                        items.map((item, itemIndex) => {
                          const producto = item.producto;
                          const nombre =
                            item.nombre ||
                            producto?.nombre ||
                            producto?.name ||
                            'Producto';

                          const imagen =
                            item.imagen ||
                            producto?.imagen ||
                            producto?.image ||
                            '';

                          const precio = Number(
                            item.precioUnitario || item.precio || 0
                          );

                          const cantidad = Number(item.cantidad || 0);

                          return (
                            <div
                              key={item._id || item.producto?._id || itemIndex}
                              className="compra-producto"
                            >
                              <div className="compra-producto__imagen">
                                {imagen ? (
                                  <img src={imagen} alt={nombre} />
                                ) : (
                                  <span>⚽</span>
                                )}
                              </div>

                              <div className="compra-producto__info">
                                <strong>{nombre}</strong>
                                <span>
                                  {cantidad} unidades
                                  {item.talle ? ` · Talle ${item.talle}` : ''}
                                </span>
                                <small>
                                  Unitario: {formatearPrecio(precio)}
                                </small>
                              </div>

                              <div className="compra-producto__subtotal">
                                <span>Subtotal</span>
                                <strong>
                                  {formatearPrecio(precio * cantidad)}
                                </strong>
                              </div>
                            </div>
                          );
                        })
                      )}

                      <div className="compra-detalle__total">
                        <span>Total de la orden</span>
                        <strong>{formatearPrecio(orden.montoTotal)}</strong>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <footer className="compras-footer">
          <div className="compras-footer__icono">⚽</div>

          <div>
            <strong>FutZone — Viví el fútbol</strong>
            <p>Tu pasión, tu equipo, tu próximo partido.</p>
          </div>

          <a href="/tienda" className="compras-footer__link">
            Volver a la tienda →
          </a>
        </footer>
      </div>
    </section>
  );
};

export default MisCompras;
