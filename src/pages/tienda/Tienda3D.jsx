
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import api from '../../helpers/api';
import { useAuth } from '../../context/AuthContext';
import './Tienda3D.css';

const sectores = [
  { valor: 'indumentaria', nombre: 'Camisetas', clase: 'showroom-sector--camisetas' },
  { valor: 'pelotas', nombre: 'Pelotas', clase: 'showroom-sector--pelotas' },
  { valor: 'accesorios', nombre: 'Botines', clase: 'showroom-sector--botines' }
];

const Tienda3D = () => {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [busquedaAplicada, setBusquedaAplicada] = useState('');
  const [categoria, setCategoria] = useState('');
  const [orden, setOrden] = useState('');
  const [cargando, setCargando] = useState(false);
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
    if (!categoria) {
      setProductos([]);
      setCargando(false);
      return;
    }

    const cargarProductos = async () => {
      try {
        setCargando(true);
        setError('');
        setMensaje('');

        const parametros = { categoria };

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
            pathname: '/showroom'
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

  const volverAlShowroom = () => {
    setCategoria('');
    setBusqueda('');
    setBusquedaAplicada('');
    setOrden('');
    setError('');
    setMensaje('');
  };

  const sectorSeleccionado = sectores.find(
    (sector) => sector.valor === categoria
  );

  return (
    <main className="showroom-page">
      <div className="showroom-contenedor">
        <header className="showroom-encabezado">
  <div>
    <span className="showroom-etiqueta">
      FUTZONE · TIENDA INTERACTIVA
    </span>

    <h1>Viví el fútbol.</h1>

    <p>
      Explorá nuestro showroom y encontrá todo lo que necesitás
      para jugar.
    </p>
  </div>

  <div className="showroom-encabezado__acciones">
    <Link
      className="tienda-boton tienda-boton--verde"
      to="/tienda"
    >
      Volver a tienda 2D
    </Link>

    <Link className="showroom-carrito" to="/carrito">
      🛒 Ver carrito
    </Link>
  </div>
</header>

        {!categoria ? (
          <section className="showroom-experiencia">
            <div className="showroom-instrucciones">
              <span>EXPLORÁ LA TIENDA</span>
              <h2>Elegí tu sector</h2>
              <p>
                Hacé clic en los sectores del showroom para descubrir
                nuestros productos.
              </p>
            </div>

            <div className="showroom-escena">
              <img
                className="showroom-imagen"
                src="/tienda3d/tienda3d.png"
                alt="Showroom FutZone con sectores de camisetas, pelotas y botines"
              />

              {sectores.map((sector) => (
                <button
                  key={sector.valor}
                  type="button"
                  className={`showroom-sector ${sector.clase}`}
                  onClick={() => {
                    setCategoria(sector.valor);
                    setBusqueda('');
                    setBusquedaAplicada('');
                    setOrden('');
                    setError('');
                    setMensaje('');
                  }}
                >
                  <span className="showroom-sector__punto" />
                  {sector.nombre}
                  <span className="showroom-sector__flecha">↗</span>
                </button>
              ))}
            </div>

            <div className="showroom-pie">
              <span>FUTZONE STORE</span>
              <span>Equipate para el próximo partido</span>
            </div>
          </section>
        ) : (
          <section className="showroom-catalogo">
            <div className="showroom-catalogo__encabezado">
              <div>
                <button
                  type="button"
                  className="showroom-volver"
                  onClick={volverAlShowroom}
                >
                  ← Volver al showroom
                </button>

                <span className="showroom-etiqueta">
                  SECTOR SELECCIONADO
                </span>

                <h2>{sectorSeleccionado?.nombre}</h2>

                <p>
                  Explorá los productos disponibles en este sector.
                </p>
              </div>

              <Link className="showroom-carrito" to="/carrito">
                🛒 Ver carrito
              </Link>
            </div>

            <section className="showroom-herramientas">
              <label className="showroom-busqueda">
                <span aria-hidden="true">⌕</span>

                <input
                  type="search"
                  placeholder="Buscar productos..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  aria-label="Buscar productos"
                />
              </label>

              <label className="showroom-orden">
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
            </section>

            {error && (
              <div className="showroom-mensaje showroom-mensaje--error" role="alert">
                {error}
              </div>
            )}

            {mensaje && (
              <div className="showroom-mensaje showroom-mensaje--exito" role="status">
                {mensaje}
              </div>
            )}

            {!cargando && productosOrdenados.length > 0 && (
              <div className="showroom-resultados">
                <h3>Productos</h3>

                <span>
                  {productosOrdenados.length}{' '}
                  {productosOrdenados.length === 1
                    ? 'producto'
                    : 'productos'}
                </span>
              </div>
            )}

            {cargando ? (
              <div className="showroom-estado" role="status">
                <span className="showroom-cargando" aria-hidden="true" />
                <p>Cargando productos...</p>
              </div>
            ) : productosOrdenados.length === 0 ? (
              <div className="showroom-vacio">
                <span>⚽</span>

                <h3>
                  {busquedaAplicada
                    ? `No encontramos productos para "${busquedaAplicada}"`
                    : 'No hay productos disponibles'}
                </h3>

                <p>Probá con otra búsqueda.</p>

                <button
                  type="button"
                  className="showroom-boton showroom-boton--verde"
                  onClick={() => setBusqueda('')}
                >
                  Limpiar búsqueda
                </button>
              </div>
            ) : (
              <div className="showroom-productos">
                {productosOrdenados.map((producto) => (
                  <article className="showroom-producto" key={producto._id}>
                    <Link
                      className="showroom-producto__imagen"
                      to={`/tienda/${producto._id}`}
                      aria-label={`Ver ${producto.nombre}`}
                    >
                      <img
                        src={producto.imagen || '/placeholder.png'}
                        alt={producto.nombre}
                        loading="lazy"
                      />

                      <span className="showroom-producto__categoria">
                        {producto.categoria === 'accesorios'
                          ? 'Botines'
                          : producto.categoria}
                      </span>
                    </Link>

                    <div className="showroom-producto__contenido">
                      <h3>{producto.nombre}</h3>

                      <div className="showroom-producto__stock">
                        <span
                          className={
                            producto.stock > 0
                              ? 'showroom-stock showroom-stock--disponible'
                              : 'showroom-stock showroom-stock--agotado'
                          }
                        >
                          {producto.stock > 0 ? 'En stock' : 'Sin stock'}
                        </span>

                        {producto.stock > 0 && (
                          <span>{producto.stock} disponibles</span>
                        )}
                      </div>

                      <p className="showroom-producto__precio">
                        {formatearPrecio(producto.precio)}
                      </p>

                      <div className="showroom-producto__acciones">
                        <Link
                          className="showroom-boton showroom-boton--borde"
                          to={`/tienda/${producto._id}`}
                        >
                          Ver producto
                        </Link>

                        <button
                          className="showroom-boton showroom-boton--verde"
                          type="button"
                          disabled={
                            producto.stock <= 0 ||
                            agregando === producto._id
                          }
                          onClick={() => agregarAlCarrito(producto)}
                        >
                          {agregando === producto._id
                            ? 'Agregando...'
                            : producto.stock <= 0
                              ? 'Sin stock'
                              : 'Agregar al carrito'}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
};

export default Tienda3D;
