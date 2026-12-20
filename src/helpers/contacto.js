export const datosContacto = {
  whatsapp: '5493810000000',
  telefono: '381 000-0000',
  email: 'contacto@futzone.com',
  direccion: 'San Miguel de Tucumán, Tucumán',
  horario: 'Todos los días de 9 a 23 hs'
};

export const linkWhatsapp = (mensaje) => {
  return `https://wa.me/${datosContacto.whatsapp}?text=${encodeURIComponent(mensaje)}`;
};