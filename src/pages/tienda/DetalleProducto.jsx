
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import api from '../../helpers/api';
import { useAuth } from '../../context/AuthContext';
import { TALLES, usaTalles, stockDeTalle } from '../../helpers/talles';
import './DetalleProducto.css';

const DetalleProducto = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { autenticado } = useAuth();

  const [producto, setProducto] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [talle, setTalle] = useState('');
  const [cargando, setCargando] = useState(true);
  const [agregando, setAgregando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    const cargarProducto = async () => {
      try {
        setCargando(true);
        setError('');
        setMensaje('');

        const respuesta = await api.get(`/productos/${id}`);
        setProducto(respuesta.data.producto);
        setCantidad(1);
        setTalle('');
      } catch (error) {
        setProducto(null);
        setError(
          error.mensaje || 'No se pudo cargar el producto.'
        );
      } finally {
        setCargando(false);
      }
    };

    cargarProducto();
  }, [id]);

  const formatearPrecio = (precio) =>
    Number(precio || 0).toLocaleString('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0
    });

  const tieneTalles = usaTalles(producto?.categoria);
  const stockDisponible = stockDeTalle(producto, talle);
  const faltaTalle = tieneTalles && !talle;

  const elegirTalle = (nuevoTalle) => {
    setTalle(nuevoTalle);
    setCantidad(1);
    setError('');
    setMensaje('');
  };

  const agregarAlCarrito = async () => {
    if (!autenticado) {
      navigate('/login', {
        state: {
          from: {
            pathname: `/tienda/${id}`
          }
        }
      });
      return;
    }

    try {
      setAgregando(true);
      setError('');
      setMensaje('');

      await api.post('/carrito/items', {
        productoId: producto._id,
        cantidad,
        ...(tieneTalles ? { talle } : {})
      });

      setMensaje(
        `${cantidad} unidad${cantidad > 1 ? 'es' : ''} de ${producto.nombre}${tieneTalles ? ` talle ${talle}` : ''} agregada${cantidad > 1 ? 's' : ''} al carrito.`
      );
    } catch (error) {
      setError(
        error.mensaje || 'No se pudo agregar el producto al carrito.'
      );
    } finally {
      setAgregando(false);
    }
  };

  if (cargando) {
    return (
      <main className="detalle-page">
        <div className="detalle-estado">
          <span className="detalle-cargando" />
          <p>Preparando tu próximo fichaje...</p>
        </div>
      </main>
    );
  }

  if (!producto) {
    return (
      <main className="detalle-page">
        <div className="detalle-no-encontrado">
          <span>⚽</span>
          <h1>Producto no encontrado</h1>
          <p>{error || 'El producto no está disponible.'}</p>
          <Link to="/tienda" className="detalle-boton detalle-boton--verde">
            Volver a la tienda
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="detalle-page">
      <div className="detalle-contenedor">

        <nav className="detalle-migas" aria-label="Ruta de navegación">
          <Link to="/">Inicio</Link>
          <span>/</span>
          <Link to="/tienda">Tienda</Link>
          <span>/</span>
          <span>{producto.nombre}</span>
        </nav>

        <Link to="/tienda" className="detalle-volver">
          <span>←</span> Volver a la tienda
        </Link>

        {error && (
          <div className="detalle-mensaje detalle-mensaje--error" role="alert">
            {error}
          </div>
        )}

        {mensaje && (
          <div className="detalle-mensaje detalle-mensaje--exito" role="status">
            <span>✓</span> {mensaje}
          </div>
        )}

        <section className="detalle-producto">

          {/* GALERÍA VISUAL */}

          <div className="detalle-visual">

            <div className="detalle-visual__encabezado">
              <span className="detalle-visual__marca">
                FUT<span>ZONE</span>
              </span>

              <span className="detalle-visual__edicion">
                FOOTBALL EQUIPMENT
              </span>
            </div>

            <div className="detalle-imagen">

              <div className="detalle-imagen__decoracion">
                FUTZONE
              </div>

              <img
                src={producto.imagen || '/placeholder.png'}
                alt={producto.nombre}
              />

              {producto.destacado && (
                <span className="detalle-destacado">
                  <span>★</span> DESTACADO
                </span>
              )}

              <span className="detalle-imagen__indice">
                PRODUCTO <span>01</span>
              </span>

            </div>

            <div className="detalle-visual__pie">
              <span>HECHO PARA EL JUEGO</span>
              <span className="detalle-visual__linea" />
              <span>FZ / STORE</span>
            </div>

          </div>

          {/* INFORMACIÓN Y COMPRA */}

          <div className="detalle-info">

            <div className="detalle-info__intro">
              <span className="detalle-info__eyebrow">
                FUTZONE STORE / EQUIPAMIENTO
              </span>

              <span className="detalle-categoria">
                {producto.categoria}
              </span>
            </div>

            <h1>{producto.nombre}</h1>

            <div className="detalle-info__subtitulo">
              PREPARADO PARA DARLO TODO.
            </div>

            <p className="detalle-descripcion">
              {producto.descripcion}
            </p>

            <div className="detalle-separador" />

            <div className="detalle-precio__bloque">
              <span className="detalle-precio__etiqueta">
                PRECIO
              </span>

              <div className="detalle-precio">
                {formatearPrecio(producto.precio)}
              </div>

              <span className="detalle-precio__nota">
                Precio en pesos argentinos
              </span>
            </div>

            <div className="detalle-stock">
              <span
                className={
                  producto.stock > 0
                    ? 'detalle-stock__estado detalle-stock__estado--disponible'
                    : 'detalle-stock__estado detalle-stock__estado--agotado'
                }
              >
                <span className="detalle-stock__punto" />

                {producto.stock > 0
                  ? 'Disponible para comprar'
                  : 'Producto agotado'}
              </span>

              {producto.stock > 0 && (
                <span className="detalle-stock__cantidad">
                  {tieneTalles && talle
                    ? `${stockDisponible} ${stockDisponible === 1 ? 'unidad' : 'unidades'} en talle ${talle}`
                    : `${producto.stock} unidades disponibles`}
                </span>
              )}
            </div>

            {producto.stock > 0 && tieneTalles && (
              <div className="detalle-talles">
                <span className="detalle-talles__titulo">
                  ELEGÍ TU TALLE
                </span>

                <div className="detalle-talles__lista" role="radiogroup" aria-label="Talles">
                  {TALLES[producto.categoria].map((opcion) => {
                    const stockOpcion = stockDeTalle(producto, opcion);
                    const agotado = stockOpcion === 0;

                    return (
                      <button
                        key={opcion}
                        type="button"
                        role="radio"
                        aria-checked={talle === opcion}
                        aria-label={agotado ? `Talle ${opcion}, sin stock` : `Talle ${opcion}`}
                        className={`detalle-talle ${talle === opcion ? 'detalle-talle--activo' : ''} ${agotado ? 'detalle-talle--agotado' : ''}`}
                        disabled={agotado}
                        onClick={() => elegirTalle(opcion)}
                      >
                        {opcion}
                      </button>
                    );
                  })}
                </div>

                {faltaTalle && (
                  <span className="detalle-talles__ayuda">
                    Elegí un talle para ver el stock y agregar al carrito.
                  </span>
                )}
              </div>
            )}

            {producto.stock > 0 && (
              <div className="detalle-compra">

                <label htmlFor="detalle-cantidad">
                  SELECCIONÁ LA CANTIDAD
                </label>

                <div className="detalle-compra__controles">

                  <div className="detalle-selector">

                    <button
                      type="button"
                      aria-label="Disminuir cantidad"
                      disabled={faltaTalle || cantidad <= 1}
                      onClick={() =>
                        setCantidad((actual) =>
                          Math.max(1, actual - 1)
                        )
                      }
                    >
                      −
                    </button>

                    <input
                      id="detalle-cantidad"
                      type="number"
                      min="1"
                      max={stockDisponible}
                      disabled={faltaTalle}
                      value={cantidad}
                      onChange={(e) => {
                        const valor = Number(e.target.value);

                        if (e.target.value === '') {
                          setCantidad('');
                          return;
                        }

                        if (Number.isInteger(valor)) {
                          setCantidad(
                            Math.min(stockDisponible, Math.max(1, valor))
                          );
                        }
                      }}
                      onBlur={() => {
                        if (!cantidad || cantidad < 1) {
                          setCantidad(1);
                        }
                      }}
                    />

                    <button
                      type="button"
                      aria-label="Aumentar cantidad"
                      disabled={faltaTalle || cantidad >= stockDisponible}
                      onClick={() =>
                        setCantidad((actual) =>
                          Math.min(stockDisponible, actual + 1)
                        )
                      }
                    >
                      +
                    </button>

                  </div>

                  <button
                    className="detalle-boton detalle-boton--verde detalle-agregar"
                    type="button"
                    disabled={agregando || faltaTalle || !cantidad || cantidad < 1}
                    onClick={agregarAlCarrito}
                  >
                    <span>
                      {agregando
                        ? 'Agregando al carrito...'
                        : faltaTalle
                          ? 'ELEGÍ UN TALLE'
                          : 'AGREGAR AL CARRITO'}
                    </span>

                    {!agregando && <span className="detalle-agregar__flecha">↗</span>}
                  </button>

                </div>

              </div>
            )}

            <div className="detalle-beneficios">

              <div className="detalle-beneficio">
                <span className="detalle-beneficio__icono">✓</span>

                <div>
                  <strong>COMPRA SEGURA</strong>
                  <p>Comprá con confianza</p>
                </div>
              </div>

              <div className="detalle-beneficio">
                <span className="detalle-beneficio__icono">⚽</span>

                <div>
                  <strong>PURA PASIÓN</strong>
                  <p>Equipate para jugar</p>
                </div>
              </div>

            </div>

            <div className="detalle-info__footer">
              FUTZONE <span>·</span> EL FÚTBOL NOS UNE
            </div>

          </div>

        </section>

      </div>
    </main>
  );
};

export default DetalleProducto;
