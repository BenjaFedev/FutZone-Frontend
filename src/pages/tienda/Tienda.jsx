
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import api from '../../helpers/api';
import { useAuth } from '../../context/AuthContext';
import { usaTalles } from '../../helpers/talles';
import './Tienda.css';

const categorias = [
  { valor: '', nombre: 'Todos' },
  { valor: 'indumentaria', nombre: 'Indumentaria' },
  { valor: 'botines', nombre: 'Botines' },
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

  const limpiarFiltros = () => {
    setBusqueda('');
    setCategoria('');
    setOrden('');
  };

  return (
    <main className="tienda-page">
      <div className="tienda-page__contenedor">
        <header className="tienda-encabezado">
          <div>
            <span className="tienda-encabezado__etiqueta">
              FutZone · Tienda deportiva
            </span>
            <h1>Prepará tu próximo partido</h1>
            <p>
              Encontrá pelotas, indumentaria, botines y accesorios para jugar.
            </p>
          </div>
          <Link to="/showroom" className="tienda-boton-showroom">
  Explorar tienda 3D
</Link>

<Link className="tienda-boton tienda-boton--borde" to="/carrito">
  Ver carrito
</Link>
        </header>

        <section className="tienda-herramientas" aria-label="Buscar y filtrar productos">
          <label className="tienda-busqueda">
            <span className="tienda-busqueda__icono" aria-hidden="true">
              ⌕
            </span>
            <input
              type="search"
              placeholder="Buscar productos..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar productos"
            />
          </label>

          <div className="tienda-filtros">
            <div className="tienda-categorias" aria-label="Filtrar por categoría">
              {categorias.map((item) => (
                <button
                  key={item.valor}
                  type="button"
                  className={`tienda-categoria ${
                    categoria === item.valor ? 'tienda-categoria--activa' : ''
                  }`}
                  aria-pressed={categoria === item.valor}
                  onClick={() => setCategoria(item.valor)}
                >
                  {item.nombre}
                </button>
              ))}
            </div>

            <label className="tienda-orden">
              <span>Ordenar por</span>
              <select
                value={orden}
                onChange={(e) => setOrden(e.target.value)}
                aria-label="Ordenar productos"
              >
                <option value="">Relevancia</option>
                <option value="precio_asc">Menor precio</option>
                <option value="precio_desc">Mayor precio</option>
                <option value="nombre">Nombre</option>
              </select>
            </label>
          </div>
        </section>

        {error && (
          <div className="tienda-mensaje tienda-mensaje--error" role="alert">
            {error}
          </div>
        )}

        {mensaje && (
          <div className="tienda-mensaje tienda-mensaje--exito" role="status">
            {mensaje}
          </div>
        )}

        {!cargando && productosOrdenados.length > 0 && (
          <div className="tienda-resultados">
            <h2>Productos</h2>
            <span>
              {productosOrdenados.length}{' '}
              {productosOrdenados.length === 1 ? 'producto' : 'productos'}
            </span>
          </div>
        )}

        {cargando ? (
          <div className="tienda-estado" role="status">
            <span className="tienda-cargando" aria-hidden="true" />
            <p>Cargando productos...</p>
          </div>
        ) : productosOrdenados.length === 0 ? (
          <div className="tienda-vacio">
            <span className="tienda-vacio__icono" aria-hidden="true">
              ⚽
            </span>
            <h2>
              {busquedaAplicada
                ? `No encontramos productos para “${busquedaAplicada}”`
                : 'No hay productos disponibles'}
            </h2>
            <p>Probá con otra búsqueda o cambiá los filtros.</p>
            <button
              className="tienda-boton tienda-boton--verde"
              type="button"
              onClick={limpiarFiltros}
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="tienda-productos">
            {productosOrdenados.map((producto) => (
              <article className="producto-card" key={producto._id}>
                <Link
                  className="producto-card__imagen"
                  to={`/tienda/${producto._id}`}
                  aria-label={`Ver ${producto.nombre}`}
                >
                  <img
                    src={producto.imagen || '/placeholder.png'}
                    alt={producto.nombre}
                    loading="lazy"
                  />
                  <span className="producto-card__categoria">
                    {producto.categoria}
                  </span>
                </Link>

                <div className="producto-card__contenido">
                  <h3>{producto.nombre}</h3>

                  <div className="producto-card__stock">
                    <span
                      className={
                        producto.stock > 0
                          ? 'producto-stock producto-stock--disponible'
                          : 'producto-stock producto-stock--agotado'
                      }
                    >
                      {producto.stock > 0 ? 'En stock' : 'Sin stock'}
                    </span>
                    {producto.stock > 0 && (
                      <span className="producto-card__unidades">
                        {producto.stock} disponibles
                      </span>
                    )}
                  </div>

                  <p className="producto-card__precio">
                    {formatearPrecio(producto.precio)}
                  </p>

                  <div className="producto-card__acciones">
                    <Link
                      className="tienda-boton tienda-boton--borde"
                      to={`/tienda/${producto._id}`}
                    >
                      Ver producto
                    </Link>

                    {usaTalles(producto.categoria) && producto.stock > 0 ? (
                      <Link
                        className="tienda-boton tienda-boton--verde"
                        to={`/tienda/${producto._id}`}
                      >
                        Elegir talle
                      </Link>
                    ) : (
                      <button
                        className="tienda-boton tienda-boton--verde"
                        type="button"
                        disabled={
                          producto.stock <= 0 || agregando === producto._id
                        }
                        onClick={() => agregarAlCarrito(producto)}
                      >
                        {agregando === producto._id
                          ? 'Agregando...'
                          : producto.stock <= 0
                            ? 'Sin stock'
                            : 'Agregar al carrito'}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default Tienda;
