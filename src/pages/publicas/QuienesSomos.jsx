import { Link } from 'react-router';
import { FaFutbol, FaHandshake, FaBolt, FaGithub, FaArrowRight } from 'react-icons/fa';
import './QuienesSomos.css';

const valores = [
  {
    icono: FaFutbol,
    titulo: 'Pasión por el fútbol',
    texto: 'Somos jugadores antes que administradores. Pensamos cada detalle como nos gustaría encontrarlo a nosotros.'
  },
  {
    icono: FaBolt,
    titulo: 'Simple y rápido',
    texto: 'Reservás tu turno en segundos, sin llamadas ni mensajes que nadie contesta.'
  },
  {
    icono: FaHandshake,
    titulo: 'Comunidad',
    texto: 'Organizamos torneos y promociones para que el fútbol siga uniendo amigos, familias y barrios.'
  }
];

const equipo = [
  {
    nombre: 'Iván Lazarte',
    rol: 'Scrum Master y desarrollador',
    detalle: 'Reservas de canchas, panel de administración e interfaz del sitio.',
    github: 'https://github.com/ivanlazartee'
  },
  {
    nombre: 'Benjamin Federico Mendez',
    rol: 'Desarrollador',
    detalle: 'Usuarios, tienda online, carrito y pagos con Mercado Pago.',
    github: 'https://github.com/BenjaFedev'
  }
];

const iniciales = (nombre) => nombre.split(' ').slice(0, 2).map((parte) => parte[0]).join('');

const QuienesSomos = () => {
  return (
    <>
      <section className="contenedor nosotros-intro">
        <div>
          <span className="nosotros-etiqueta">Quiénes somos</span>
          <h1 className="nosotros-titulo">
            Hicimos el lugar donde <span>nos gustaría jugar</span>
          </h1>
          <p className="nosotros-texto">
            FutZone nació en Tucumán con una idea simple: que reservar una cancha sea tan fácil como armar el grupo de WhatsApp. Juntamos canchas de fútbol 5, 7 y 11, reservas online y una tienda con todo lo que necesitás para el partido.
          </p>
          <Link to="/canchas" className="boton boton-verde">
            Reservá tu cancha
            <FaArrowRight />
          </Link>
        </div>
        <img src="/banners/banner-reservas.webp" alt="Cancha de FutZone iluminada de noche" className="nosotros-imagen" />
      </section>

      <section className="contenedor nosotros-seccion">
        <h2 className="titulo-seccion">Lo que nos mueve</h2>
        <div className="nosotros-valores">
          {valores.map(({ icono: Icono, titulo, texto }) => (
            <article key={titulo} className="nosotros-valor">
              <span className="nosotros-valor__icono">
                <Icono />
              </span>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="contenedor nosotros-seccion">
        <h2 className="titulo-seccion">Nuestro equipo</h2>
        <div className="nosotros-equipo">
          {equipo.map((integrante) => (
            <article key={integrante.nombre} className="nosotros-integrante">
              <span className="nosotros-integrante__avatar">{iniciales(integrante.nombre)}</span>
              <div>
                <h3>{integrante.nombre}</h3>
                <p className="nosotros-integrante__rol">{integrante.rol}</p>
                <p className="nosotros-integrante__detalle">{integrante.detalle}</p>
                {integrante.github && (
                  <a href={integrante.github} target="_blank" rel="noreferrer" className="nosotros-integrante__enlace">
                    <FaGithub />
                    GitHub
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
};

export default QuienesSomos;