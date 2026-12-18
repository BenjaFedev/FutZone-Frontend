import './SelectorTurnos.css';

const SelectorTurnos = ({ turnos, turnoElegido, onElegir, cargando }) => {
  if (cargando) {
    return <div className="cargando" />;
  }

  if (turnos.length === 0) {
    return <p className="mensaje">No hay turnos para esta fecha.</p>;
  }

  const libres = turnos.filter((turno) => turno.estado === 'libre').length;

  return (
    <>
      <p className="turnos__resumen">{libres} turnos libres</p>

      <div className="turnos__grilla">
        {turnos.map((turno) => {
          const libre = turno.estado === 'libre';
          const clases = ['turnos__boton'];

          if (!libre) clases.push('turnos__boton--bloqueado');
          if (turno.hora === turnoElegido) clases.push('turnos__boton--elegido');

          return (
            <button
              key={turno.hora}
              type="button"
              className={clases.join(' ')}
              disabled={!libre}
              onClick={() => onElegir(turno.hora)}
            >
              {turno.hora}
            </button>
          );
        })}
      </div>

      <div className="turnos__leyenda">
        <span><span className="turnos__punto" />Libre</span>
        <span><span className="turnos__punto turnos__punto--elegido" />Elegido</span>
        <span><span className="turnos__punto turnos__punto--bloqueado" />Ocupado o pasado</span>
      </div>
    </>
  );
};

export default SelectorTurnos;