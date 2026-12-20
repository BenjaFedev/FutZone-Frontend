import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import './CarruselBanners.css';

const banners = [
  {
    imagen: '/banners/banner-reservas.webp',
    texto: 'Reservá tu cancha y equipate para vivir el fútbol',
    enlace: '/canchas'
  },
  {
    imagen: '/banners/banner-torneo.webp',
    texto: 'Torneo Regional NOA 2027: armá tu equipo y representá a tu provincia',
    enlace: '/contacto'
  },
  {
    imagen: '/banners/banner-promo.webp',
    texto: 'Promo de fin de año: camisetas oficiales del fútbol argentino con descuento',
    enlace: '/tienda'
  }
];

const tiempoPorBanner = 6000;

const CarruselBanners = () => {
  const [actual, setActual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const inicioToque = useRef(null);

  useEffect(() => {
    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (pausado || sinMovimiento) return;

    const intervalo = setInterval(() => {
      setActual((indice) => (indice + 1) % banners.length);
    }, tiempoPorBanner);

    return () => clearInterval(intervalo);
  }, [pausado, actual]);

  const irA = (indice) => {
    setActual((indice + banners.length) % banners.length);
  };

  const empezarToque = (e) => {
    inicioToque.current = e.touches[0].clientX;
  };

  const terminarToque = (e) => {
    if (inicioToque.current === null) return;

    const distancia = e.changedTouches[0].clientX - inicioToque.current;
    if (Math.abs(distancia) > 50) irA(distancia < 0 ? actual + 1 : actual - 1);

    inicioToque.current = null;
  };

  return (
    <section
      className="carrusel"
      aria-roledescription="carrusel"
      aria-label="Novedades de FutZone"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onTouchStart={empezarToque}
      onTouchEnd={terminarToque}
    >
      <div className="carrusel__ventana">
        <div className="carrusel__pista" style={{ transform: `translateX(-${actual * 100}%)` }}>
          {banners.map((banner, indice) => (
            <Link
              key={banner.imagen}
              to={banner.enlace}
              className="carrusel__banner"
              aria-hidden={indice !== actual}
              tabIndex={indice === actual ? 0 : -1}
            >
              <img
                src={banner.imagen}
                alt={banner.texto}
                loading={indice === 0 ? 'eager' : 'lazy'}
                draggable="false"
              />
            </Link>
          ))}
        </div>

        <button
          type="button"
          className="carrusel__flecha carrusel__flecha--izquierda"
          aria-label="Banner anterior"
          onClick={() => irA(actual - 1)}
        >
          <FaChevronLeft />
        </button>
        <button
          type="button"
          className="carrusel__flecha carrusel__flecha--derecha"
          aria-label="Banner siguiente"
          onClick={() => irA(actual + 1)}
        >
          <FaChevronRight />
        </button>
      </div>

      <div className="carrusel__puntos">
        {banners.map((banner, indice) => (
          <button
            key={banner.imagen}
            type="button"
            className={`carrusel__punto ${indice === actual ? 'carrusel__punto--activo' : ''}`}
            aria-label={`Ver banner ${indice + 1}`}
            aria-current={indice === actual}
            onClick={() => irA(indice)}
          />
        ))}
      </div>
    </section>
  );
};

export default CarruselBanners;