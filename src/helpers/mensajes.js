const mensajes = {
  400: 'Revisá los datos ingresados.',
  401: 'Iniciá sesión para continuar.',
  403: 'No tenés permisos para realizar esta acción.',
  404: 'No encontramos lo que buscás.',
  409: 'Ya existe un registro con esos datos.',
  500: 'Ocurrió un error, probá de nuevo en unos minutos o contactá a la empresa.'
};

export const mensajePorEstado = (status) => {
  return mensajes[status] || 'Ocurrió un error inesperado.';
};