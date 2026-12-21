import axios from 'axios';
import { mensajePorEstado } from './mensajes';

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    'https://futzone-backend-9cl9.onrender.com/api',
  withCredentials: true
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      error.mensaje = 'No pudimos conectar con el servidor. Revisá tu conexión.';
    } else {
      const { status, data } = error.response;
      error.mensaje = data?.mensaje || mensajePorEstado(status);
      error.errores = data?.errores || [];
    }

    return Promise.reject(error);
  }
);

export default api;
