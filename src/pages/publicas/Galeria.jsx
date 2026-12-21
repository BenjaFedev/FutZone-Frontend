import { useEffect, useState } from 'react';
import { FaTimes, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import api from '../../helpers/api';
import { nombreTipo } from '../../helpers/canchas';
import './Galeria.css';

const fotosFijas = [
  { imagen: '/banners/banner-reservas.webp', titulo: 'Nuestras canchas de noche' },
  { imagen: '/banners/banner-torneo.webp', titulo: 'Torneo Regional NOA 2027' },
  { imagen: '/banners/banner-promo.webp', titulo: 'Promo de fin de año en la tienda' }
];

const Galeria = () => {
  const [fotos, setFotos] = useState(fotosFijas);
  const [abierta, setAbierta] = useState(null);

  useEffect(() => {
    const obtenerFotos = async () => {
      try {
        const { data } = await api.get('/canchas');
        const fotosCanchas = data
          .filter((cancha) => cancha.imagen)
          .map((cancha) => ({ imagen: cancha.imagen, titulo: `${cancha.nombre} · ${nombreTipo(cancha.tipo)}` }));

        setFotos([...fotosCanchas, ...fotosFijas]);
      } catch {
        setFotos(fotosFijas);
      }
    };

    obtenerFotos();
  }, []);

  useEffect(() => {
    if (abierta === null) return;

    const usarTeclado = (e) => {
      if (e.key === 'Escape') setAbierta(null);
      if (e.key === 'ArrowRight') setAbierta((indice) => (indice + 1) % fotos.length);
      if (e.key === 'ArrowLeft') setAbierta((indice) => (indice - 1 + fotos.length) % fotos.length);
    };

    document.addEventListener('keydown', usarTeclado);
    return () => document.removeEventListener('keydown', usarTeclado);
  }, [abierta, fotos.length]);

  const mover = (paso) => {
    setAbierta((indice) => (indice + paso + fotos.length) % fotos.length);
  };

  return (
    <section className="contenedor">
      <h1 className="titulo-seccion">Galería</h1>
      <p className="galeria__intro">Conocé nuestras canchas y lo que pasa en FutZone. Tocá una foto para verla en grande.</p>

      <div className="galeria__grilla">
        {fotos.map((foto, indice) => (
          <button
            key={`${indice}-${foto.imagen}`}
            type="button"
            className="galeria__foto"
            onClick={() => setAbierta(indice)}
          >
            <img src={foto.imagen} alt={foto.titulo} loading="lazy" />
            <span className="galeria__titulo">{foto.titulo}</span>
          </button>
        ))}
      </div>

      {abierta !== null && (
        <div className="galeria__visor" role="dialog" aria-modal="true" aria-label={fotos[abierta].titulo} onClick={() => setAbierta(null)}>
          <button type="button" className="galeria__boton galeria__cerrar" aria-label="Cerrar" onClick={() => setAbierta(null)}>
            <FaTimes />
          </button>

          <figure className="galeria__figura" onClick={(e) => e.stopPropagation()}>
            <img src={fotos[abierta].imagen} alt={fotos[abierta].titulo} />
            <figcaption>
              {fotos[abierta].titulo}
              <span>{abierta + 1} / {fotos.length}</span>
            </figcaption>
          </figure>

          <button
            type="button"
            className="galeria__boton galeria__anterior"
            aria-label="Foto anterior"
            onClick={(e) => {
              e.stopPropagation();
              mover(-1);
            }}
          >
            <FaChevronLeft />
          </button>
          <button
            type="button"
            className="galeria__boton galeria__siguiente"
            aria-label="Foto siguiente"
            onClick={(e) => {
              e.stopPropagation();
              mover(1);
            }}
          >
            <FaChevronRight />
          </button>
        </div>
      )}
    </section>
  );
};

export default Galeria;