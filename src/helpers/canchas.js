const datosTipo = {
  F5: { nombre: 'Fútbol 5', jugadores: 10 },
  F7: { nombre: 'Fútbol 7', jugadores: 14 },
  F11: { nombre: 'Fútbol 11', jugadores: 22 }
};

export const nombreTipo = (tipo) => datosTipo[tipo]?.nombre || tipo;

export const maxJugadores = (tipo) => datosTipo[tipo]?.jugadores || 0;

export const nombreSuperficie = (superficie) => {
  return superficie === 'sintetico' ? 'Césped sintético' : 'Césped natural';
};