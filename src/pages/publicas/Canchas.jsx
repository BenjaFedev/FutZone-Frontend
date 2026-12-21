import { useEffect, useState } from 'react';
import api from '../../helpers/api';
import CardCancha from '../../components/canchas/CardCancha';
import './Canchas.css';

const tipos = ['Todas', 'F5', 'F7', 'F11'];

const Canchas = () => {
  const [canchas, setCanchas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [tipoElegido, setTipoElegido] = useState('Todas');

  useEffect(() => {
    const obtenerCanchas = async () => {
      try {
        const { data } = await api.get('/canchas');
        setCanchas(data);
      } catch (error) {
        setError(error.mensaje);
      } finally {
        setCargando(false);
      }
    };

    obtenerCanchas();
  }, []);

  const canchasFiltradas = tipoElegido === 'Todas'
    ? canchas
    : canchas.filter((cancha) => cancha.tipo === tipoElegido);

  return (
    <section className="contenedor">
      <div className="canchas__encabezado">
        <h1 className="titulo-seccion">Nuestras canchas</h1>
        <div className="canchas__filtros">
          {tipos.map((tipo) => (
            <button
              key={tipo}
              type="button"
              className={`canchas__filtro ${tipoElegido === tipo ? 'canchas__filtro--activo' : ''}`}
              onClick={() => setTipoElegido(tipo)}
            >
              {tipo}
            </button>
          ))}
        </div>
      </div>

      {cargando && <div className="cargando" />}

      {error && <p className="mensaje mensaje-error">{error}</p>}

      {!cargando && !error && canchasFiltradas.length === 0 && (
        <p className="mensaje">No hay canchas disponibles para este tipo.</p>
      )}

      <div className="canchas__grilla">
        {canchasFiltradas.map((cancha) => (
          <CardCancha key={cancha._id} cancha={cancha} />
        ))}
      </div>
    </section>
  );
};

export default Canchas;