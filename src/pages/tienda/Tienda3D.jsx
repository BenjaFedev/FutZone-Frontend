
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import api from '../../helpers/api';
import { useAuth } from '../../context/AuthContext';
import { usaTalles } from '../../helpers/talles';
import './Tienda3D.css';

const BASE = '/tienda3d/';

const sectores = [
  {
    valor: 'indumentaria',
    nombre: 'Camisetas',
    imagen: `${BASE}estante-camisetas.png`,
    archivos: ['river.png', 'arg.png', 'boca.png', 'inde.png', 'barca.png', 'real.png'],
    categoriaVisual: 'camiseta'
  },
  {
    valor: 'pelotas',
    nombre: 'Pelotas',
    imagen: `${BASE}estante-pelotas.png`,
    archivos: Array.from({ length: 9 }, (_, i) => `pelota${i + 1}.png`),
    categoriaVisual: 'pelota'
  },
  {
    valor: 'botines',
    nombre: 'Botines',
    imagen: `${BASE}estante-botines.png`,
    archivos: Array.from({ length: 9 }, (_, i) => `botin${i + 1}.png`),
    categoriaVisual: 'botin'
  }
];

const Tienda3D = () => {
  const showroomRef = useRef(null);

  const [vista, setVista] = useState('showroom');
  const [sectorActivo, setSectorActivo] = useState(0);
  const [productoActivo, setProductoActivo] = useState(null);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [agregando, setAgregando] = useState(null);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [pantallaCompleta, setPantallaCompleta] = useState(false);
  const [direccionSlider, setDireccionSlider] = useState('derecha');

  const { autenticado } = useAuth();
  const navigate = useNavigate();

  const sector = sectores[sectorActivo];

  useEffect(() => {
    const actualizarPantalla = () => {
      const activo = document.fullscreenElement === showroomRef.current;
      setPantallaCompleta(activo);

      document.body.classList.toggle(
        'showroom-fullscreen-activo',
        activo
      );
    };

    document.addEventListener('fullscreenchange', actualizarPantalla);

    return () => {
      document.removeEventListener('fullscreenchange', actualizarPantalla);
      document.body.classList.remove('showroom-fullscreen-activo');
    };
  }, []);

  useEffect(() => {
    if (vista !== 'estante') return;

    const cargarProductos = async () => {
      try {
        setCargando(true);
        setError('');

        const respuesta = await api.get('/productos', {
          params: { categoria: sector.valor }
        });

        const lista = respuesta.data.productos || respuesta.data;

        setProductos(Array.isArray(lista) ? lista : []);
      } catch (err) {
        setProductos([]);
        setError(
          err.mensaje || 'No se pudieron cargar los productos de este sector.'
        );
      } finally {
        setCargando(false);
      }
    };

    cargarProductos();
  }, [vista, sector.valor]);

  useEffect(() => {
    const cerrarConEscape = (e) => {
      if (e.key === 'Escape') setProductoActivo(null);
    };

    window.addEventListener('keydown', cerrarConEscape);

    return () => window.removeEventListener('keydown', cerrarConEscape);
  }, []);

  const formatearPrecio = (precio) =>
    Number(precio || 0).toLocaleString('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0
    });

  const alternarPantallaCompleta = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await showroomRef.current?.requestFullscreen();
      }
    } catch (err) {
      console.error('No se pudo activar pantalla completa:', err);
    }
  };

  const entrarAlSector = (indice) => {
    setSectorActivo(indice);
    setVista('estante');
    setProductoActivo(null);
    setError('');
    setMensaje('');
  };

  const cambiarSector = (direccion) => {
    setDireccionSlider(direccion === 1 ? 'derecha' : 'izquierda');

    setSectorActivo((actual) =>
      (actual + direccion + sectores.length) % sectores.length
    );

    setProductoActivo(null);
    setError('');
    setMensaje('');
  };

  const volverAlShowroom = () => {
    setVista('showroom');
    setProductoActivo(null);
    setError('');
    setMensaje('');
  };
const buscarProductoVisual = (archivo) => {
  const nombres = {
    'river.png': 'river',
    'arg.png': 'argentina',
    'boca.png': 'boca',
    'inde.png': 'independiente',
    'barca.png': 'barcelona',
    'real.png': 'real madrid'
  };

  const nombreBuscado = nombres[archivo];

  if (!nombreBuscado) return null;

  return productos.find((producto) =>
    producto.nombre.toLowerCase().includes(nombreBuscado)
  ) || null;
};
  const elegirProductoVisual = (archivo, indice) => {
  const productoReal = buscarProductoVisual(archivo);

  setProductoActivo({
    archivo,
    producto: productoReal,
    indice
  });
};

  const agregarAlCarrito = async (producto) => {
    if (!producto) return;

    if (usaTalles(producto.categoria)) {
      navigate(`/tienda/${producto._id}`);
      return;
    }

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
    } catch (err) {
      setError(err.mensaje || 'No se pudo agregar el producto al carrito.');
    } finally {
      setAgregando(null);
    }
  };

  const nombreVisual = (archivo) => {
    const nombre = archivo.replace('.png', '');

    const nombres = {
      river: 'Camiseta River Plate',
      boca: 'Camiseta Boca Juniors',
      real: 'Camiseta Real Madrid',
      barca: 'Camiseta Barcelona',
      inde: 'Camiseta Independiente',
      arg: 'Camiseta Argentina'
    };

    if (nombres[nombre]) return nombres[nombre];
    if (nombre.startsWith('botin')) return `Botín FutZone ${nombre.replace('botin', '')}`;
    if (nombre.startsWith('pelota')) return `Pelota FutZone ${nombre.replace('pelota', '')}`;

    return nombre;
  };

  const productoDetalle = productoActivo?.producto;
  const archivoDetalle = productoActivo?.archivo;

  return (
    <main className="showroom-page">
      <div className="showroom-contenedor">
        <section
          ref={showroomRef}
          className={`showroom-experiencia ${
            pantallaCompleta ? 'showroom-experiencia--fullscreen' : ''
          }`}
        >
          <header className="showroom-panel">
            <div className="showroom-panel__texto">
              <span className="showroom-etiqueta">
                FUTZONE · TIENDA INTERACTIVA
              </span>

              <h1>
                {vista === 'showroom' ? 'Elegí tu sector' : sector.nombre}
              </h1>

              <p>
                {vista === 'showroom'
                  ? 'Explorá nuestro showroom y descubrí todo lo que necesitás para jugar.'
                  : 'Seleccioná un producto del estante para ver sus detalles.'}
              </p>
            </div>

            <div className="showroom-panel__acciones">
              {vista === 'estante' && (
                <button
                  type="button"
                  className="showroom-volver"
                  onClick={volverAlShowroom}
                >
                  ← Volver al showroom
                </button>
              )}

              <Link className="showroom-carrito" to="/carrito">
                🛒 Ver carrito
              </Link>

              <button
                type="button"
                className="showroom-fullscreen-boton"
                onClick={alternarPantallaCompleta}
              >
                {pantallaCompleta ? '✕ Salir' : '⛶ Expandir'}
              </button>
            </div>
          </header>

          <div className={`showroom-escena showroom-escena--${vista}`}>
            {vista === 'showroom' ? (
              <>
                <img
                  className="showroom-imagen"
                  src={`${BASE}tienda3d.png`}
                  alt="Showroom FutZone"
                />

                <div className="showroom-escena__sombra" />

                <button
                  className="showroom-sector showroom-sector--camisetas"
                  onClick={() => entrarAlSector(0)}
                >
                  <span className="showroom-sector__punto" />
                  Camisetas ↗
                </button>

                <button
                  className="showroom-sector showroom-sector--pelotas"
                  onClick={() => entrarAlSector(1)}
                >
                  <span className="showroom-sector__punto" />
                  Pelotas ↗
                </button>

                <button
                  className="showroom-sector showroom-sector--botines"
                  onClick={() => entrarAlSector(2)}
                >
                  <span className="showroom-sector__punto" />
                  Botines ↗
                </button>
              </>
            ) : (
              <div
                key={sector.valor}
                className={`showroom-estante showroom-estante--${direccionSlider}`}
              >
                <img
                  className="showroom-imagen showroom-imagen--estante"
                  src={sector.imagen}
                  alt={`Estante de ${sector.nombre}`}
                />

                <div className="showroom-escena__sombra" />

                <button
                  type="button"
                  className="showroom-slider showroom-slider--anterior"
                  onClick={() => cambiarSector(-1)}
                  aria-label="Estante anterior"
                >
                  ‹
                </button>

                <button
                  type="button"
                  className="showroom-slider showroom-slider--siguiente"
                  onClick={() => cambiarSector(1)}
                  aria-label="Estante siguiente"
                >
                  ›
                </button>

                <div className={`showroom-objetos showroom-objetos--${sector.categoriaVisual}`}>
  {sector.valor === 'botines' ? (
    <div className="showroom-coming-soon">
      <div className="showroom-coming-soon__luz" />

      <div className="showroom-coming-soon__contenido">
        <span className="showroom-coming-soon__pelota">⚽</span>

        <span className="showroom-coming-soon__marca">
          FUTZONE · STORE
        </span>

        <h2>
          COMING
          <span>SOON</span>
        </h2>

        <p>
          Estamos preparando
          <br />
          algo increíble.
        </p>

        <div className="showroom-coming-soon__badge">
          <span />
          NUEVA COLECCIÓN EN CAMINO
        </div>
      </div>
    </div>
  ) : (
    sector.archivos.map((archivo, indice) => {
      const productoReal = productos[indice] || productos[0];

      return (
        <button
          type="button"
          key={archivo}
          className="showroom-objeto"
          style={{
            '--objeto-indice': indice
          }}
          onClick={() => elegirProductoVisual(archivo, indice)}
          aria-label={`Ver ${productoReal?.nombre || nombreVisual(archivo)}`}
        >
          <img
            src={`${BASE}${archivo}`}
            alt={nombreVisual(archivo)}
            loading="lazy"
          />
        </button>
      );
    })
  )}
</div>

                {cargando && (
                  <div className="showroom-cargando-overlay">
                    <span className="showroom-cargando" />
                    <p>Cargando productos...</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <footer className="showroom-pie">
            <span>FUTZONE STORE</span>
            <span>
              {vista === 'showroom'
                ? 'Equipate para el próximo partido'
                : `${sector.nombre} · ${sectorActivo + 1} / ${sectores.length}`}
            </span>
          </footer>

          {productoActivo && (
            <div
              className="showroom-detalle-overlay"
              onClick={() => setProductoActivo(null)}
            >
              <section
                className="showroom-detalle"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label="Detalle del producto"
              >
                <button
                  type="button"
                  className="showroom-detalle__cerrar"
                  onClick={() => setProductoActivo(null)}
                  aria-label="Cerrar detalle"
                >
                  ×
                </button>

                <div className="showroom-detalle__visual">
                  <img
                    src={`${BASE}${archivoDetalle}`}
                    alt={productoDetalle?.nombre || nombreVisual(archivoDetalle)}
                  />
                </div>

                <div className="showroom-detalle__info">
                  <span className="showroom-etiqueta">
                    FUTZONE · PRODUCTO
                  </span>

                  <h2>
                    {productoDetalle?.nombre || nombreVisual(archivoDetalle)}
                  </h2>

                  {productoDetalle ? (
                    <>
                      <strong className="showroom-detalle__precio">
                        {formatearPrecio(productoDetalle.precio)}
                      </strong>

                      <button
                        type="button"
                        className="showroom-boton showroom-boton--verde showroom-detalle__agregar"
                        disabled={
                          productoDetalle.stock <= 0 ||
                          agregando === productoDetalle._id
                        }
                        onClick={() => agregarAlCarrito(productoDetalle)}
                      >
                        {agregando === productoDetalle._id
                          ? 'Agregando...'
                          : productoDetalle.stock <= 0
                            ? 'Sin stock'
                            : usaTalles(productoDetalle.categoria)
                              ? 'Elegir talle'
                              : 'Agregar al carrito'}
                      </button>
                    </>
                  ) : (
                    <p className="showroom-detalle__aviso">
                      Estamos cargando la información de este producto.
                    </p>
                  )}
                </div>
              </section>
            </div>
          )}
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
      </div>
    </main>
  );
};

export default Tienda3D;
