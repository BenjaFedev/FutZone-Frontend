
import { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Row,
  Spinner
} from 'react-bootstrap';
import api from '../../helpers/api';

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
        setOrdenes(respuesta.data.ordenes || []);
      } catch (error) {
        setError(error.mensaje || 'No se pudieron cargar tus compras.');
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

  const formatearFecha = (fecha) =>
    new Date(fecha).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

  const colorEstado = (estado) => {
    switch (estado) {
      case 'aprobado':
        return 'success';
      case 'pendiente':
        return 'warning';
      case 'rechazado':
      case 'cancelado':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  if (cargando) {
    return (
      <section className="container py-5 text-center">
        <Spinner animation="border" />
        <p className="mt-3">Cargando tus compras...</p>
      </section>
    );
  }

  return (
    <section className="container py-5">
      <h1 className="mb-4">Mis compras</h1>

      {error && <Alert variant="danger">{error}</Alert>}

      {ordenes.length === 0 ? (
        <div className="text-center py-5">
          <h4>Todavía no tenés compras</h4>
          <p className="text-muted">
            Cuando realices una compra, aparecerá acá.
          </p>
          <Button href="/tienda" variant="primary">
            Ir a la tienda
          </Button>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {ordenes.map((orden) => {
            const id = orden._id;
            const items = orden.items || [];
            const unidades = items.reduce(
              (total, item) => total + item.cantidad,
              0
            );

            return (
              <Card key={id} className="shadow-sm">
                <Card.Body>
                  <Row className="align-items-center">
                    <Col md={8}>
                      <h5>Compra #{String(id).slice(-8)}</h5>

                      <p className="text-muted mb-2">
                        {formatearFecha(orden.createdAt)}
                      </p>

                      <Badge bg={colorEstado(orden.estado)}>
                        Estado: {orden.estado}
                      </Badge>

                      <p className="mt-3 mb-1">
                        Productos: {unidades}
                      </p>

                      <h5>{formatearPrecio(orden.montoTotal)}</h5>
                    </Col>

                    <Col md={4} className="text-md-end mt-3 mt-md-0">
                      <Button
                        variant="outline-primary"
                        onClick={() =>
                          setOrdenExpandida(
                            ordenExpandida === id ? null : id
                          )
                        }
                      >
                        {ordenExpandida === id
                          ? 'Ocultar detalle'
                          : 'Ver detalle'}
                      </Button>
                    </Col>
                  </Row>

                  {ordenExpandida === id && (
                    <div className="mt-4 border-top pt-3">
                      <h6>Detalle de la compra</h6>

                      {items.map((item, index) => (
                        <div
                          key={item.producto || index}
                          className="d-flex justify-content-between align-items-center border-bottom py-3 gap-3"
                        >
                          <div className="d-flex align-items-center gap-3">
                            {item.imagen && (
                              <img
                                src={item.imagen}
                                alt={item.nombre}
                                style={{
                                  width: '60px',
                                  height: '60px',
                                  objectFit: 'contain'
                                }}
                              />
                            )}

                            <div>
                              <strong>{item.nombre}</strong>
                              <p className="mb-0 text-muted">
                                Cantidad: {item.cantidad}
                              </p>
                              <small>
                                Unitario: {formatearPrecio(item.precioUnitario)}
                              </small>
                            </div>
                          </div>

                          <strong>
                            {formatearPrecio(
                              item.precioUnitario * item.cantidad
                            )}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </Card.Body>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default MisCompras;
