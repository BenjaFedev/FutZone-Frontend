export const fechaHoy = () => {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Tucuman' });
};

export const sumarDias = (fecha, dias) => {
  const nuevaFecha = new Date(`${fecha}T12:00:00`);
  nuevaFecha.setDate(nuevaFecha.getDate() + dias);
  return nuevaFecha.toISOString().slice(0, 10);
};