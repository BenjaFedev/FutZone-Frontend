import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  FaCalendarCheck,
  FaLightbulb,
  FaShower,
  FaParking,
  FaArrowRight,
  FaShoppingBag
} from 'react-icons/fa';
import api from '../../helpers/api';
import { formatearPrecio } from '../../helpers/formatos';
import CardCancha from '../../components/canchas/CardCancha';
import './Inicio.css';

const beneficios = [
  {
    icono: FaCalendarCheck,
    titulo: 'Reservá online',
    texto: 'Elegí cancha, día y horario desde el celular en menos de un minuto.'
  },
  {
    icono: FaLightbulb,
    titulo: 'Iluminación LED',
    texto: 'Jugá de noche con la cancha iluminada como de día.'
  },
  {
    icono: FaShower,
    titulo: 'Vestuarios',
    texto: 'Duchas y vestuarios para cambiarte antes y después del partido.'
  },
  {
    icono: FaParking,
    titulo: 'Estacionamiento',
    texto: 'Lugar para dejar el auto o la moto sin preocuparte.'
  }
];

const conStock = (productos) => productos.filter((producto) => producto.stock > 0);

const Inicio = () => {
  const [canchas, setCanchas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargandoCanchas, setCargandoCanchas] = useState(true);
  const [errorCanchas, setErrorCanchas] = useState('');

  useEffect(() => {
    const obtenerCanchas = async () => {
      try {
        const { data } = await api.get('/canchas');
        setCanchas(data.slice(0, 3));
      } catch (error) {
        setErrorCanchas(error.mensaje);
      } finally {
        setCargandoCanchas(false);
      }
    };

    const obtenerProductos = async () => {
      try {
        const destacados = await api.get('/productos', { params: { destacado: true } });
        let lista = conStock(destacados.data.productos || []);

        if (lista.length === 0) {
          const todos = await api.get('/productos');
          lista = conStock(todos.data.productos || [])
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        setProductos(lista.slice(0, 4));
      } catch {
        setProductos([]);
      }
    };

    obtenerCanchas();
    obtenerProductos();
  }, []);

  return (
    <>
      <section className="inicio-hero">
        <div className="contenedor inicio-hero__contenido">
          <span className="inicio-hero__etiqueta">Complejo deportivo en Tucumán</span>
          <h1 className="inicio-hero__titulo">
            Viví el fútbol.
            <br />
            <span>Jugá en FutZone.</span>
          </h1>
          <p className="inicio-hero__texto">
            Reservá tu cancha de fútbol 5, 7 u 11 en segundos y encontrá todo el equipamiento que necesitás en nuestra tienda.
          </p>
          <div className="inicio-hero__botones">
            <Link to="/canchas" className="boton boton-verde">
              Reservar cancha
              <FaArrowRight />
            </Link>
            <Link to="/tienda" className="boton boton-borde">
              <FaShoppingBag />
              Ir a la tienda
            </Link>
          </div>
        </div>
      </section>

      <section className="contenedor inicio-seccion">
        <h2 className="titulo-seccion">¿Por qué FutZone?</h2>
        <div className="inicio-beneficios">
          {beneficios.map(({ icono: Icono, titulo, texto }) => (
            <article key={titulo} className="inicio-beneficio">
              <span className="inicio-beneficio__icono">
                <Icono />
              </span>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="contenedor inicio-seccion">
        <div className="inicio-seccion__encabezado">
          <h2 className="titulo-seccion">Nuestras canchas</h2>
          <Link to="/canchas" className="inicio-ver-todo">
            Ver todas
            <FaArrowRight />
          </Link>
        </div>

        {cargandoCanchas && <div className="cargando" />}

        {!cargandoCanchas && errorCanchas && <p className="mensaje mensaje-error">{errorCanchas}</p>}

        {!cargandoCanchas && !errorCanchas && canchas.length === 0 && (
          <p className="mensaje">Pronto vas a poder reservar nuestras canchas.</p>
        )}

        {!cargandoCanchas && !errorCanchas && canchas.length > 0 && (
          <div className="inicio-canchas">
            {canchas.map((cancha) => (
              <CardCancha key={cancha._id} cancha={cancha} />
            ))}
          </div>
        )}
      </section>

      {productos.length > 0 && (
        <section className="contenedor inicio-seccion">
          <div className="inicio-seccion__encabezado">
            <h2 className="titulo-seccion">Productos destacados</h2>
            <Link to="/tienda" className="inicio-ver-todo">
              Ver tienda
              <FaArrowRight />
            </Link>
          </div>

          <div className="inicio-productos">
            {productos.map((producto) => (
              <Link key={producto._id} to="/tienda" className="inicio-producto">
                <div className="inicio-producto__imagen">
                  {producto.imagen && <img src={producto.imagen} alt={producto.nombre} />}
                </div>
                <div className="inicio-producto__cuerpo">
                  <span className="inicio-producto__categoria">{producto.categoria}</span>
                  <h3 className="inicio-producto__nombre">{producto.nombre}</h3>
                  <p className="inicio-producto__precio">{formatearPrecio(producto.precio)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="contenedor inicio-seccion">
        <div className="inicio-llamado">
          <div>
            <h2>¿Ya armaste el equipo?</h2>
            <p>Elegí tu cancha y asegurá tu turno antes de que se ocupe.</p>
          </div>
          <Link to="/canchas" className="boton boton-verde">
            Reservar ahora
            <FaArrowRight />
          </Link>
        </div>
      </section>
    </>
  );
};

export default Inicio;