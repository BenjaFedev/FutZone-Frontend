export const datosContacto = {
  whatsapp: '5493816755692',
  telefono: '381 675-5692',
  email: 'lazarteivan18@gmail.com',
  direccion: 'San Miguel de Tucumán, Tucumán',
  horario: 'Todos los días de 9 a 23 hs'
};

export const linkWhatsapp = (mensaje) => {
  return `https://wa.me/${datosContacto.whatsapp}?text=${encodeURIComponent(mensaje)}`;
};