
import { createContext, useContext, useEffect, useState } from 'react';
import api from '../helpers/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const verificarSesion = async () => {
      try {
        const respuesta = await api.get('/usuarios/perfil');
        setUsuario(respuesta.data.usuario);
        sessionStorage.setItem('usuario', JSON.stringify(respuesta.data.usuario));
      } catch {
        setUsuario(null);
        sessionStorage.removeItem('usuario');
      } finally {
        setCargando(false);
      }
    };

    verificarSesion();
  }, []);

  const iniciarSesion = async (email, password) => {
    const respuesta = await api.post('/usuarios/login', {
      email,
      password
    });

    setUsuario(respuesta.data.usuario);
    sessionStorage.setItem('usuario', JSON.stringify(respuesta.data.usuario));

    return respuesta.data;
  };

  const cerrarSesion = async () => {
    try {
      await api.post('/usuarios/logout');
    } finally {
      setUsuario(null);
      sessionStorage.removeItem('usuario');
    }
  };

  const actualizarUsuario = (datos) => {
    setUsuario(datos);
    sessionStorage.setItem('usuario', JSON.stringify(datos));
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        cargando,
        iniciarSesion,
        cerrarSesion,
        actualizarUsuario,
        autenticado: Boolean(usuario),
        esAdmin: usuario?.rol === 'admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
