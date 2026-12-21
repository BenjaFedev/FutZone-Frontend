import { useCallback, useEffect, useState } from 'react';
import { FaEye, FaUserSlash, FaUserCheck, FaTrashAlt, FaSearch } from 'react-icons/fa';
import api from '../../helpers/api';
import { alerta } from '../../helpers/alertas';
import { useAuth } from '../../context/AuthContext';
import ModalUsuario from '../../components/admin/ModalUsuario';
import './AdminUsuarios.css';

const AdminUsuarios = () => {
  const { usuario: yo } = useAuth();

  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtros, setFiltros] = useState({ q: '', estado: '' });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [procesandoId, setProcesandoId] = useState('');
  const [detalle, setDetalle] = useState(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);

  useEffect(() => {
    const texto = busqueda.trim();
    if (texto === filtros.q) return;

    const temporizador = setTimeout(() => {
      setCargando(true);
      setFiltros((actuales) => ({ ...actuales, q: texto }));
    }, 400);

    return () => clearTimeout(temporizador);
  }, [busqueda, filtros.q]);

  useEffect(() => {
    const obtenerUsuarios = async () => {
      try {
        const params = Object.fromEntries(Object.entries(filtros).filter(([, valor]) => valor));
        const { data } = await api.get('/admin/usuarios', { params });
        setUsuarios(data);
        setError('');
      } catch (error) {
        setError(error.mensaje);
      } finally {
        setCargando(false);
      }
    };

    obtenerUsuarios();
  }, [filtros]);

  const cambiarEstadoFiltro = (e) => {
    setCargando(true);
    setFiltros((actuales) => ({ ...actuales, estado: e.target.value }));
  };

  const verDetalle = async (usuario) => {
    setModalAbierto(true);
    setCargandoDetalle(true);
    setDetalle({ usuario, reservas: [] });

    try {
      const { data } = await api.get(`/admin/usuarios/${usuario._id}`);
      setDetalle(data);
    } catch (error) {
      setModalAbierto(false);
      alerta.fire({ icon: 'error', title: 'No pudimos cargar el usuario', text: error.mensaje });
    } finally {
      setCargandoDetalle(false);
    }
  };

  const cerrarDetalle = useCallback(() => {
    setModalAbierto(false);
    setDetalle(null);
  }, []);

  const cambiarEstado = async (usuario) => {
    const suspender = usuario.activo;

    const confirmacion = await alerta.fire({
      icon: 'warning',
      title: suspender ? '¿Suspender esta cuenta?' : '¿Reactivar esta cuenta?',
      html: `<b>${usuario.nombre} ${usuario.apellido}</b><br>${usuario.email}<br><br>${
        suspender ? 'No va a poder iniciar sesión hasta que la reactives.' : 'Va a poder volver a iniciar sesión.'
      }`,
      showCancelButton: true,
      confirmButtonText: suspender ? 'Sí, suspender' : 'Sí, reactivar',
      cancelButtonText: 'Volver'
    });

    if (!confirmacion.isConfirmed) return;

    setProcesandoId(usuario._id);

    try {
      const { data } = await api.patch(`/admin/usuarios/${usuario._id}/estado`);

      setUsuarios((actuales) => actuales
        .map((actual) => (actual._id === usuario._id ? { ...actual, activo: data.usuario.activo } : actual))
        .filter((actual) => !filtros.estado || (filtros.estado === 'activos') === actual.activo));

      alerta.fire({ icon: 'success', title: data.mensaje });
    } catch (error) {
      alerta.fire({ icon: 'error', title: 'No pudimos cambiar el estado', text: error.mensaje });
    } finally {
      setProcesandoId('');
    }
  };

  const eliminar = async (usuario) => {
    const confirmacion = await alerta.fire({
      icon: 'warning',
      title: '¿Eliminar esta cuenta?',
      html: `<b>${usuario.nombre} ${usuario.apellido}</b><br>${usuario.email}<br><br>Sus reservas futuras se cancelan y sus datos se borran definitivamente en 30 días.`,
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Volver',
      confirmButtonColor: '#ff5c5c'
    });

    if (!confirmacion.isConfirmed) return;

    setProcesandoId(usuario._id);

    try {
      const { data } = await api.delete(`/admin/usuarios/${usuario._id}`);
      setUsuarios((actuales) => actuales.filter((actual) => actual._id !== usuario._id));
      alerta.fire({ icon: 'success', title: 'Usuario eliminado', text: data.mensaje });
    } catch (error) {
      alerta.fire({ icon: 'error', title: 'No pudimos eliminarlo', text: error.mensaje });
    } finally {
      setProcesandoId('');
    }
  };

  const hayFiltros = Boolean(busqueda.trim() || filtros.estado);

  return (
    <>
      <div className="admin-encabezado">
        <div>
          <h1 className="admin-titulo">Usuarios</h1>
          <p className="admin-subtitulo">Clientes y administradores del sistema</p>
        </div>
      </div>

      <div className="admin-panel">
        <div className="admin-filtros usuarios-admin__filtros">
          <div className="admin-campo">
            <label htmlFor="buscar-usuario">Buscar</label>
            <div className="usuarios-admin__buscador">
              <FaSearch />
              <input
                id="buscar-usuario"
                type="search"
                placeholder="Nombre, apellido o email"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
          </div>

          <div className="admin-campo">
            <label htmlFor="filtro-estado-usuario">Estado</label>
            <select
              id="filtro-estado-usuario"
              value={filtros.estado}
              onChange={cambiarEstadoFiltro}
            >
              <option value="">Todos</option>
              <option value="activos">Activos</option>
              <option value="suspendidos">Suspendidos</option>
            </select>
          </div>
        </div>

        {cargando && <div className="cargando" />}

        {!cargando && error && <p className="mensaje mensaje-error">{error}</p>}

        {!cargando && !error && usuarios.length === 0 && (
          <p className="mensaje">
            {hayFiltros ? 'No hay usuarios que coincidan con la búsqueda.' : 'Todavía no hay usuarios.'}
          </p>
        )}

        {!cargando && !error && usuarios.length > 0 && (
          <>
            <p className="admin-contador">
              <b>{usuarios.length}</b> {usuarios.length === 1 ? 'usuario' : 'usuarios'}
            </p>

            <div className="admin-tabla-contenedor">
              <table className="admin-tabla">
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th>Teléfono</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th aria-label="Acciones" />
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((usuario) => {
                    const esAdmin = usuario.rol === 'admin';
                    const soyYo = usuario._id === yo?._id || usuario.email === yo?.email;
                    const procesando = procesandoId === usuario._id;

                    return (
                      <tr key={usuario._id}>
                        <td data-label="Usuario" className="admin-tabla__principal admin-tabla__flexible">
                          <b>{usuario.nombre} {usuario.apellido}</b>
                          {soyYo && <span className="usuarios-admin__vos">Vos</span>}
                          <span className="admin-tabla__secundario">{usuario.email}</span>
                        </td>
                        <td data-label="Teléfono">{usuario.telefono || '—'}</td>
                        <td data-label="Rol">
                          <span className={`pastilla ${esAdmin ? 'pastilla--verde' : 'pastilla--gris'}`}>
                            {esAdmin ? 'Admin' : 'Cliente'}
                          </span>
                        </td>
                        <td data-label="Estado">
                          <span className={`pastilla ${usuario.activo ? 'pastilla--verde' : 'pastilla--roja'}`}>
                            {usuario.activo ? 'Activo' : 'Suspendido'}
                          </span>
                        </td>
                        <td className="admin-tabla__acciones">
                          <div className="admin-acciones">
                            <button
                              type="button"
                              className="admin-accion"
                              aria-label="Ver detalle"
                              title="Ver detalle"
                              onClick={() => verDetalle(usuario)}
                            >
                              <FaEye />
                              <span>Ver</span>
                            </button>

                            {!esAdmin && !soyYo && (
                              <>
                                <button
                                  type="button"
                                  className="admin-accion"
                                  aria-label={usuario.activo ? 'Suspender' : 'Reactivar'}
                                  title={usuario.activo ? 'Suspender' : 'Reactivar'}
                                  disabled={procesando}
                                  onClick={() => cambiarEstado(usuario)}
                                >
                                  {usuario.activo ? <FaUserSlash /> : <FaUserCheck />}
                                  <span>{usuario.activo ? 'Suspender' : 'Reactivar'}</span>
                                </button>
                                <button
                                  type="button"
                                  className="admin-accion admin-accion--peligro"
                                  aria-label="Eliminar"
                                  title="Eliminar"
                                  disabled={procesando}
                                  onClick={() => eliminar(usuario)}
                                >
                                  <FaTrashAlt />
                                  <span>Eliminar</span>
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {modalAbierto && (
        <ModalUsuario detalle={detalle} cargando={cargandoDetalle} onCerrar={cerrarDetalle} />
      )}
    </>
  );
};

export default AdminUsuarios;