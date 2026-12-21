import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import api from '../../helpers/api';
import { stockDeTalle } from '../../helpers/talles';
import './Carrito.css';

const CHECKOUT_STORAGE_KEY = 'futzone_checkout_request';

const generarUUID = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));

  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  return [...bytes]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
};

const obtenerCheckoutRequestId = (items) => {
  const fingerprint = JSON.stringify(
    items
      .map((item) => ({
        productoId: item.producto?._id,
        talle: item.talle || null,
        cantidad: item.cantidad
      }))
      .sort((a, b) =>
        `${a.productoId}-${a.talle}`.localeCompare(`${b.productoId}-${b.talle}`)
      )
  );

  try {
    const guardado = sessionStorage.getItem(CHECKOUT_STORAGE_KEY);

    if (guardado) {
      const checkout = JSON.parse(guardado);

      if (
        checkout.checkoutRequestId &&
        checkout.fingerprint === fingerprint
      ) {
        return checkout.checkoutRequestId;
      }
    }

    const checkoutRequestId = generarUUID();

    sessionStorage.setItem(
      CHECKOUT_STORAGE_KEY,
      JSON.stringify({ checkoutRequestId, fingerprint })
    );

    return checkoutRequestId;
  } catch {
    return generarUUID();
  }
};

const formatearPrecio = (precio) =>
  Number(precio || 0).toLocaleString('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  });

const Carrito = () => {
  const [carrito, setCarrito] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(null);
  const [pagando, setPagando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargarCarrito = useCallback(async () => {
    try {
      const respuesta = await api.get('/carrito');
      setCarrito(respuesta.data.carrito || respuesta.data);
      setError('');
    } catch (error) {
      setError(error.mensaje || 'No se pudo cargar el carrito.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarCarrito();
  }, [cargarCarrito]);

  const items = carrito?.items || [];

  const totalCalculado = items.reduce((total, item) => {
    const precio = item.producto?.precio || 0;
    return total + precio * item.cantidad;
  }, 0);

  const total = carrito?.total ?? totalCalculado;
  const cantidadProductos = items.reduce(
    (cantidad, item) => cantidad + item.cantidad,
    0
  );

  const cambiarCantidad = async (productoId, talle, cantidad) => {
    try {
      setActualizando(`${productoId}-${talle}`);
      setError('');
      setMensaje('');

      const respuesta = await api.patch(`/carrito/items/${productoId}`, {
        cantidad,
        ...(talle ? { talle } : {})
      });

      setCarrito(respuesta.data.carrito || respuesta.data);
    } catch (error) {
      setError(error.mensaje || 'No se pudo actualizar la cantidad.');
      await cargarCarrito();
    } finally {
      setActualizando(null);
    }
  };

  const eliminarProducto = async (productoId, talle) => {
    try {
      setActualizando(`${productoId}-${talle}`);
      setError('');
      setMensaje('');

      const respuesta = await api.delete(`/carrito/items/${productoId}`, {
        params: talle ? { talle } : {}
      });
      setCarrito(respuesta.data.carrito || respuesta.data);
      setMensaje('Producto eliminado del carrito.');
    } catch (error) {
      setError(error.mensaje || 'No se pudo eliminar el producto.');
    } finally {
      setActualizando(null);
    }
  };

  const vaciarCarrito = async () => {
    if (!window.confirm('¿Querés vaciar todo el carrito?')) return;

    try {
      setActualizando('todos');
      setError('');
      setMensaje('');

      await api.delete('/carrito');
      await cargarCarrito();
      setMensaje('Carrito vaciado correctamente.');
    } catch (error) {
      setError(error.mensaje || 'No se pudo vaciar el carrito.');
    } finally {
      setActualizando(null);
    }
  };

  const irAPagar = async () => {
    if (!items.length) {
      setError('Tu carrito está vacío.');
      return;
    }

    try {
      setPagando(true);
      setError('');
      setMensaje('');

      const checkoutRequestId = obtenerCheckoutRequestId(items);
      const respuesta = await api.post('/ordenes', { checkoutRequestId });

      if (respuesta.data.checkout_url) {
        window.location.href = respuesta.data.checkout_url;
        return;
      }

      setError('El servidor no devolvió el enlace de pago.');
      setPagando(false);
    } catch (error) {
      setError(
        error.response?.status === 409
          ? error.mensaje || 'El stock cambió. Revisá tu carrito.'
          : error.mensaje || 'No se pudo iniciar el pago.'
      );

      await cargarCarrito();
      setPagando(false);
    }
  };

  if (cargando) {
    return (
      <main className="carrito-pagina">
        <div className="carrito-contenedor carrito-cargando">
          <span className="carrito-spinner" aria-hidden="true" />
          <p>Cargando carrito...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="carrito-pagina">
      <div className="carrito-contenedor">
        <header className="carrito-encabezado">
          <div>
            <span className="carrito-eyebrow">Tu compra</span>
            <h1>Mi carrito</h1>
            <p>Revisá tus productos antes de continuar.</p>
          </div>

          <Link className="carrito-volver" to="/tienda">
            Seguir comprando
          </Link>
        </header>

        {error && (
          <div className="carrito-mensaje carrito-mensaje--error" role="alert">
            {error}
          </div>
        )}

        {mensaje && (
          <div className="carrito-mensaje carrito-mensaje--exito" role="status">
            {mensaje}
          </div>
        )}

        {items.length === 0 ? (
          <section className="carrito-vacio">
            <span className="carrito-vacio__icono" aria-hidden="true">
              🛒
            </span>
            <h2>Tu carrito está vacío</h2>
            <p>Cuando agregues productos, los vas a encontrar acá.</p>
            <Link className="carrito-boton carrito-boton--verde" to="/tienda">
              Explorar la tienda
            </Link>
          </section>
        ) : (
          <div className="carrito-layout">
            <section className="carrito-lista" aria-label="Productos del carrito">
              {items.map((item) => {
                const producto = item.producto;
                const productoId = producto?._id;
                const precio = producto?.precio || 0;
                const subtotal = precio * item.cantidad;
                const talle = item.talle || null;
                const stockItem = stockDeTalle(producto, talle);
                const sinStock = stockItem === 0;
                const bloqueado =
                  pagando ||
                  actualizando === `${productoId}-${talle}` ||
                  actualizando === 'todos';

                return (
                  <article className="carrito-item" key={`${productoId}-${talle}`}>
                    <div className="carrito-item__imagen">
                      <img
                        src={producto?.imagen || '/placeholder.png'}
                        alt={producto?.nombre || 'Producto'}
                      />
                    </div>

                    <div className="carrito-item__contenido">
                      <div className="carrito-item__cabecera">
                        <div>
                          <span className="carrito-item__categoria">
                            {producto?.categoria || 'Producto'}
                          </span>
                          <h2>{producto?.nombre || 'Producto sin nombre'}</h2>
                          {talle && (
                            <span className="carrito-item__talle">
                              Talle {talle}
                            </span>
                          )}
                        </div>

                        <button
                          className="carrito-eliminar"
                          type="button"
                          disabled={bloqueado}
                          onClick={() => eliminarProducto(productoId, talle)}
                          aria-label={`Eliminar ${producto?.nombre || 'producto'}`}
                        >
                          Eliminar
                        </button>
                      </div>

                      <p className="carrito-item__precio">
                        Precio unitario: {formatearPrecio(precio)}
                      </p>

                      <p className="carrito-item__subtotal">
                        Subtotal{' '}
                        <strong>{formatearPrecio(subtotal)}</strong>
                      </p>

                      {sinStock && (
                        <p className="carrito-stock carrito-stock--agotado">
                          {talle
                            ? `El talle ${talle} está sin stock.`
                            : 'Este producto está sin stock.'}
                        </p>
                      )}

                      <div className="carrito-cantidad">
                        <span>Cantidad</span>
                        <div className="carrito-cantidad__controles">
                          <button
                            type="button"
                            disabled={item.cantidad <= 1 || bloqueado}
                            onClick={() =>
                              cambiarCantidad(productoId, talle, item.cantidad - 1)
                            }
                            aria-label="Disminuir cantidad"
                          >
                            −
                          </button>

                          <output aria-live="polite">{item.cantidad}</output>

                          <button
                            type="button"
                            disabled={
                              item.cantidad >= stockItem || bloqueado
                            }
                            onClick={() =>
                              cambiarCantidad(productoId, talle, item.cantidad + 1)
                            }
                            aria-label="Aumentar cantidad"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="carrito-resumen">
              <span className="carrito-eyebrow">Detalle</span>
              <h2>Resumen de compra</h2>

              <div className="carrito-resumen__linea">
                <span>
                  Productos ({cantidadProductos})
                </span>
                <span>{formatearPrecio(total)}</span>
              </div>

              <div className="carrito-resumen__total">
                <span>Total</span>
                <strong>{formatearPrecio(total)}</strong>
              </div>

              <p className="carrito-resumen__nota">
                El envío y cualquier costo adicional se informan antes de
                confirmar el pago.
              </p>

              <button
                className="carrito-boton carrito-boton--verde carrito-boton--ancho"
                type="button"
                disabled={pagando || actualizando !== null}
                onClick={irAPagar}
              >
                {pagando ? 'Preparando el pago...' : 'Ir a pagar'}
              </button>

              <Link
                className="carrito-boton carrito-boton--borde carrito-boton--ancho"
                to="/tienda"
              >
                Seguir comprando
              </Link>

              <button
                className="carrito-boton carrito-boton--peligro carrito-boton--ancho"
                type="button"
                disabled={pagando || actualizando !== null}
                onClick={vaciarCarrito}
              >
                Vaciar carrito
              </button>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
};

export default Carrito;