
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap';
import api from '../../helpers/api';
import { useAuth } from '../../context/AuthContext';

const categorias = [
  { valor: '', nombre: 'Todos' },
  { valor: 'indumentaria', nombre: 'Indumentaria' },
  { valor: 'pelotas', nombre: 'Pelotas' },
  { valor: 'bebidas', nombre: 'Bebidas' },
  { valor: 'accesorios', nombre: 'Accesorios' }
];

const Tienda = () => {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [busquedaAplicada, setBusquedaAplicada] = useState('');
  const [categoria, setCategoria] = useState('');
  const [orden, setOrden] = useState('');
  const [cargando, setCargando] = useState(true);
  const [agregando, setAgregando] = useState(null);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const { autenticado } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const demora = setTimeout(() => {
      setBusquedaAplicada(busqueda.trim());
    }, 400);

    return () => clearTimeout(demora);
  }, [busqueda]);

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        setCargando(true);
        setError('');

        const parametros = {};

        if (categoria) parametros.categoria = categoria;
        if (busquedaAplicada) parametros.q = busquedaAplicada;
        if (orden === 'precio_asc') parametros.orden = 'precio_asc';

        const respuesta = await api.get('/productos', {
          params: parametros
        });

        const lista = respuesta.data.productos || respuesta.data;
        setProductos(Array.isArray(lista) ? lista : []);
      } catch (error) {
        setProductos([]);
        setError(error.mensaje || 'No se pudieron cargar los productos.');
      } finally {
        setCargando(false);
      }
    };

    cargarProductos();
  }, [categoria, busquedaAplicada, orden]);

  const formatearPrecio = (precio) =>
    Number(precio || 0).toLocaleString('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0
    });

  const productosOrdenados = [...productos].sort((a, b) => {
    if (orden === 'precio_desc') return b.precio - a.precio;
    if (orden === 'nombre') return a.nombre.localeCompare(b.nombre);
    return 0;
  });

  const agregarAlCarrito = async (producto) => {
    if (!autenticado) {
      navigate('/login', {
        state: {
          from: {
            pathname: '/tienda'
          }
        }
      });
      return;
    }

    try {
      setAgregando(producto._id);
      setError('');
      setMensaje('');

      await api.post('/carrito/items', {
        productoId: producto._id,
        cantidad: 1
      });

      setMensaje(`${producto.nombre} agregado al carrito.`);
    } catch (error) {
      setError(error.mensaje || 'No se pudo agregar el producto al carrito.');
    } finally {
      setAgregando(null);
    }
  };

  return (
    <section className="container py-5">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h1>Tienda FutZone</h1>
          <p className="text-muted mb-0">
            Todo lo que necesitás para tu próximo partido.
          </p>
        </div>

        <Button as={Link} to="/carrito" variant="outline-primary">
          Ver carrito
        </Button>
      </div>

      <Form.Control
        type="search"
        placeholder="Buscar productos..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        className="mb-3"
      />

      <div className="d-flex flex-wrap gap-2 mb-3">
        {categorias.map((item) => (
          <Button
            key={item.valor}
            variant={categoria === item.valor ? 'primary' : 'outline-primary'}
            onClick={() => setCategoria(item.valor)}
          >
            {item.nombre}
          </Button>
        ))}
      </div>

      <div className="d-flex justify-content-end mb-4">
        <Form.Select
          value={orden}
          onChange={(e) => setOrden(e.target.value)}
          style={{ maxWidth: '220px' }}
          aria-label="Ordenar productos"
        >
          <option value="">Ordenar por</option>
          <option value="precio_asc">Menor precio</option>
          <option value="precio_desc">Mayor precio</option>
          <option value="nombre">Nombre</option>
        </Form.Select>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {mensaje && <Alert variant="success">{mensaje}</Alert>}

      {cargando ? (
        <div className="text-center py-5">
          <Spinner animation="border" />
          <p className="mt-3">Cargando productos...</p>
        </div>
      ) : productosOrdenados.length === 0 ? (
        <div className="text-center py-5">
          <h4>
            {busquedaAplicada
              ? `No encontramos productos para "${busquedaAplicada}"`
              : 'No hay productos disponibles.'}
          </h4>

          <Button
            variant="outline-primary"
            onClick={() => {
              setBusqueda('');
              setCategoria('');
              setOrden('');
            }}
          >
            Ver todos
          </Button>
        </div>
      ) : (
        <Row>
          {productosOrdenados.map((producto) => (
            <Col key={producto._id} xs={12} sm={6} md={4} lg={3} className="mb-4">
              <Card className="h-100 shadow-sm">
                <Link to={`/tienda/${producto._id}`}>
                  <Card.Img
                    variant="top"
                    src={producto.imagen || '/placeholder.png'}
                    alt={producto.nombre}
                    style={{ height: '210px', objectFit: 'contain', padding: '12px' }}
                  />
                </Link>

                <Card.Body className="d-flex flex-column">
                  <Card.Title>{producto.nombre}</Card.Title>

                  <Card.Text className="text-muted">
                    {producto.categoria}
                  </Card.Text>

                  <h5>{formatearPrecio(producto.precio)}</h5>

                  {producto.stock <= 0 && (
                    <Alert variant="danger" className="py-1 text-center">
                      Sin stock
                    </Alert>
                  )}

                  <Button
                    as={Link}
                    to={`/tienda/${producto._id}`}
                    variant="outline-primary"
                    className="mb-2"
                  >
                    Ver producto
                  </Button>

                  <Button
                    variant="primary"
                    className="mt-auto"
                    disabled={producto.stock <= 0 || agregando === producto._id}
                    onClick={() => agregarAlCarrito(producto)}
                  >
                    {agregando === producto._id
                      ? 'Agregando...'
                      : producto.stock <= 0
                        ? 'Sin stock'
                        : 'Agregar al carrito'}
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </section>
  );
};

export default Tienda;
