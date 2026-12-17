
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Button, Spinner, Alert, Card, Row, Col } from 'react-bootstrap';
import api from '../../helpers/api';

const Carrito = () => {
  const [carrito, setCarrito] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(null);
  const [pagando, setPagando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargarCarrito = async () => {
    try {
      setCargando(true);
      const respuesta = await api.get('/carrito');
      setCarrito(respuesta.data.carrito || respuesta.data);
      setError('');
    } catch (error) {
      setError(error.mensaje || 'No se pudo cargar el carrito.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCarrito();
  }, []);

  const items = carrito?.items || [];

  const totalCalculado = items.reduce((total, item) => {
    const producto = item.producto;
    return total + (producto?.precio || 0) * item.cantidad;
  }, 0);

  const total = carrito?.total ?? totalCalculado;

  const formatearPrecio = (precio) =>
    precio.toLocaleString('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0
    });

  const cambiarCantidad = async (productoId, cantidad) => {
    try {
      setActualizando(productoId);
      setError('');
      setMensaje('');

      const respuesta = await api.patch(`/carrito/items/${productoId}`, {
        cantidad
      });

      setCarrito(respuesta.data.carrito || respuesta.data);
    } catch (error) {
      setError(error.mensaje || 'No se pudo actualizar la cantidad.');
      await cargarCarrito();
    } finally {
      setActualizando(null);
    }
  };

  const eliminarProducto = async (productoId) => {
    try {
      setActualizando(productoId);
      setError('');
      setMensaje('');

      const respuesta = await api.delete(`/carrito/items/${productoId}`);

      setCarrito(respuesta.data.carrito || respuesta.data);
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
    try {
      setPagando(true);
      setError('');
      setMensaje('');

      const respuesta = await api.post('/ordenes');

      if (respuesta.data.checkout_url) {
        window.location.href = respuesta.data.checkout_url;
      } else {
        setError('El servidor no devolvió el enlace de pago.');
        setPagando(false);
      }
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
      <section className="container py-5 text-center">
        <Spinner animation="border" />
        <p className="mt-3">Cargando carrito...</p>
      </section>
    );
  }

  return (
    <section className="container py-5">
      <h1 className="mb-4">Mi carrito</h1>

      {error && <Alert variant="danger">{error}</Alert>}
      {mensaje && <Alert variant="success">{mensaje}</Alert>}

      {items.length === 0 ? (
        <div className="text-center py-5">
          <h3>Tu carrito está vacío</h3>
          <p className="text-muted">Agregá productos de nuestra tienda.</p>
          <Button as={Link} to="/tienda" variant="primary">
            Ir a la tienda
          </Button>
        </div>
      ) : (
        <>
          <Row>
            <Col lg={8}>
              {items.map((item) => {
                const producto = item.producto;
                const productoId = producto?._id;
                const subtotal = (producto?.precio || 0) * item.cantidad;
                const sinStock = producto?.stock === 0;

                return (
                  <Card className="mb-3" key={productoId}>
                    <Card.Body>
                      <Row className="align-items-center">
                        <Col xs={4} md={3}>
                          <img
                            src={producto?.imagen || '/placeholder.png'}
                            alt={producto?.nombre}
                            className="img-fluid rounded"
                          />
                        </Col>

                        <Col xs={8} md={9}>
                          <h5>{producto?.nombre}</h5>

                          <p className="mb-1">
                            Precio unitario: {formatearPrecio(producto?.precio || 0)}
                          </p>

                          <p className="mb-2">
                            Subtotal: {item.cantidad} × {formatearPrecio(producto?.precio || 0)} ={' '}
                            <strong>{formatearPrecio(subtotal)}</strong>
                          </p>

                          {sinStock && (
                            <Alert variant="danger" className="py-1">
                              Sin stock
                            </Alert>
                          )}

                          <div className="d-flex align-items-center gap-2 flex-wrap">
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              disabled={
                                item.cantidad <= 1 ||
                                actualizando === productoId ||
                                pagando
                              }
                              onClick={() =>
                                cambiarCantidad(productoId, item.cantidad - 1)
                              }
                            >
                              −
                            </Button>

                            <span>{item.cantidad}</span>

                            <Button
                              variant="outline-secondary"
                              size="sm"
                              disabled={
                                item.cantidad >= producto?.stock ||
                                actualizando === productoId ||
                                pagando
                              }
                              onClick={() =>
                                cambiarCantidad(productoId, item.cantidad + 1)
                              }
                            >
                              +
                            </Button>

                            <Button
                              variant="outline-danger"
                              size="sm"
                              disabled={actualizando === productoId || pagando}
                              onClick={() => eliminarProducto(productoId)}
                            >
                              Eliminar
                            </Button>
                          </div>
                        </Col>
                      </Row>
                    </Card.Body>
                  </Card>
                );
              })}
            </Col>

            <Col lg={4}>
              <Card>
                <Card.Body>
                  <h4>Resumen de compra</h4>

                  <p>Productos: {items.reduce((suma, item) => suma + item.cantidad, 0)}</p>

                  <h3>{formatearPrecio(total)}</h3>

                  <Button
                    variant="success"
                    className="w-100 mt-3"
                    disabled={pagando || actualizando !== null}
                    onClick={irAPagar}
                  >
                    {pagando ? 'Preparando el pago...' : 'Ir a pagar'}
                  </Button>

                  <Button
                    variant="outline-secondary"
                    className="w-100 mt-2"
                    as={Link}
                    to="/tienda"
                    disabled={pagando}
                  >
                    Seguir comprando
                  </Button>

                  <Button
                    variant="outline-danger"
                    className="w-100 mt-2"
                    onClick={vaciarCarrito}
                    disabled={pagando || actualizando !== null}
                  >
                    Vaciar carrito
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </section>
  );
};

export default Carrito;
