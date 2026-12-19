const ZONA = 'America/Argentina/Tucuman';

export const fechaHoy = () => {
  return new Date().toLocaleDateString('en-CA', { timeZone: ZONA });
};

export const sumarDias = (fecha, dias) => {
  const nuevaFecha = new Date(`${fecha}T12:00:00`);
  nuevaFecha.setDate(nuevaFecha.getDate() + dias);
  return nuevaFecha.toISOString().slice(0, 10);
};

export const minutosHasta = (fecha, hora) => {
  const ahora = new Date(new Date().toLocaleString('en-US', { timeZone: ZONA }));
  const turno = new Date(`${fecha}T${hora}:00`);
  return Math.floor((turno - ahora) / 60000);
};