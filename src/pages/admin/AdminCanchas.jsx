import { useCallback, useEffect, useState } from 'react';
import { FaPlus, FaPen, FaToggleOn, FaToggleOff, FaTrashAlt } from 'react-icons/fa';
import api from '../../helpers/api';
import { alerta } from '../../helpers/alertas';
import { formatearPrecio } from '../../helpers/formatos';
import { nombreTipo, nombreSuperficie } from '../../helpers/canchas';
import FormularioCancha from '../../components/admin/FormularioCancha';
import './AdminCanchas.css';

const filtrosVacios = { tipo: '', estado: '' };

const AdminCanchas = () => {
  const [canchas, setCanchas] = useState([]);
  const [filtros, setFiltros] = useState(filtrosVacios);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [procesandoId, setProcesandoId] = useState('');
  const [formulario, setFormulario] = useState({ abierto: false, cancha: null });

  useEffect(() => {
    const obtenerCanchas = async () => {
      try {
        const params = Object.fromEntries(Object.entries(filtros).filter(([, valor]) => valor));
        const { data } = await api.get('/canchas/admin', { params });
        setCanchas(data);
        setError('');
      } catch (error) {
        setError(error.mensaje);
      } finally {
        setCargando(false);
      }
    };

    obtenerCanchas();
  }, [filtros]);

  const cambiarFiltro = (e) => {
    setCargando(true);
    setFiltros((actuales) => ({ ...actuales, [e.target.name]: e.target.value }));
  };

  const cumpleFiltros = (cancha) => {
    if (filtros.tipo && cancha.tipo !== filtros.tipo) return false;
    if (filtros.estado === 'activas' && !cancha.activa) return false;
    if (filtros.estado === 'inactivas' && cancha.activa) return false;
    return true;
  };

  const cerrarFormulario = useCallback(() => {
    setFormulario({ abierto: false, cancha: null });
  }, []);

  const canchaGuardada = (cancha, mensaje) => {
    setCanchas((actuales) => {
      const existe = actuales.some((actual) => actual._id === cancha._id);
      const lista = existe
        ? actuales.map((actual) => (actual._id === cancha._id ? cancha : actual))
        : [...actuales, cancha];

      return lista.filter(cumpleFiltros).sort((a, b) => a.nombre.localeCompare(b.nombre));
    });

    cerrarFormulario();
    alerta.fire({ icon: 'success', title: mensaje });
  };

  const cambiarEstado = async (cancha) => {
    const desactivar = cancha.activa;

    const confirmacion = await alerta.fire({
      icon: 'warning',
      title: desactivar ? '¿Desactivar esta cancha?' : '¿Activar esta cancha?',
      html: `<b>${cancha.nombre}</b><br><br>${
        desactivar
          ? 'Deja de aparecer en la web y nadie la puede reservar. Las reservas que ya existen se mantienen.'
          : 'Vuelve a aparecer en la web y se puede reservar.'
      }`,
      showCancelButton: true,
      confirmButtonText: desactivar ? 'Sí, desactivar' : 'Sí, activar',
      cancelButtonText: 'Volver'
    });

    if (!confirmacion.isConfirmed) return;

    setProcesandoId(cancha._id);

    try {
      const { data } = await api.patch(`/canchas/${cancha._id}/estado`);

      setCanchas((actuales) => actuales
        .map((actual) => (actual._id === cancha._id ? { ...actual, activa: data.cancha.activa } : actual))
        .filter(cumpleFiltros));

      alerta.fire({ icon: 'success', title: data.mensaje });
    } catch (error) {
      alerta.fire({ icon: 'error', title: 'No pudimos cambiar el estado', text: error.mensaje });
    } finally {
      setProcesandoId('');
    }
  };

  const eliminar = async (cancha) => {
    const confirmacion = await alerta.fire({
      icon: 'warning',
      title: '¿Eliminar esta cancha?',
      html: `<b>${cancha.nombre}</b><br><br>Se borra junto con su foto. Esta acción no se puede deshacer.`,
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Volver',
      confirmButtonColor: '#ff5c5c'
    });

    if (!confirmacion.isConfirmed) return;

    setProcesandoId(cancha._id);

    try {
      const { data } = await api.delete(`/canchas/${cancha._id}`);
      setCanchas((actuales) => actuales.filter((actual) => actual._id !== cancha._id));
      alerta.fire({ icon: 'success', title: data.mensaje });
    } catch (error) {
      alerta.fire({ icon: 'error', title: 'No pudimos eliminarla', text: error.mensaje });
    } finally {
      setProcesandoId('');
    }
  };

  const hayFiltros = Object.values(filtros).some((valor) => valor);

  return (
    <>
      <div className="admin-encabezado">
        <div>
          <h1 className="admin-titulo">Canchas</h1>
          <p className="admin-subtitulo">Creá, editá y administrá las canchas del complejo</p>
        </div>
        <button
          type="button"
          className="boton boton-verde canchas-admin__nueva"
          onClick={() => setFormulario({ abierto: true, cancha: null })}
        >
          <FaPlus />
          Nueva cancha
        </button>
      </div>

      <div className="admin-panel">
        <div className="admin-filtros canchas-admin__filtros">
          <div className="admin-campo">
            <label htmlFor="filtro-tipo-cancha">Tipo</label>
            <select id="filtro-tipo-cancha" name="tipo" value={filtros.tipo} onChange={cambiarFiltro}>
              <option value="">Todos los tipos</option>
              <option value="F5">Fútbol 5</option>
              <option value="F7">Fútbol 7</option>
              <option value="F11">Fútbol 11</option>
            </select>
          </div>

          <div className="admin-campo">
            <label htmlFor="filtro-estado-cancha">Estado</label>
            <select id="filtro-estado-cancha" name="estado" value={filtros.estado} onChange={cambiarFiltro}>
              <option value="">Todas</option>
              <option value="activas">Activas</option>
              <option value="inactivas">Inactivas</option>
            </select>
          </div>
        </div>

        {cargando && <div className="cargando" />}

        {!cargando && error && <p className="mensaje mensaje-error">{error}</p>}

        {!cargando && !error && canchas.length === 0 && (
          <p className="mensaje">
            {hayFiltros ? 'No hay canchas con esos filtros.' : 'Todavía no hay canchas. Creá la primera con "Nueva cancha".'}
          </p>
        )}

        {!cargando && !error && canchas.length > 0 && (
          <>
            <p className="admin-contador">
              <b>{canchas.length}</b> {canchas.length === 1 ? 'cancha' : 'canchas'}
            </p>

            <div className="admin-tabla-contenedor">
              <table className="admin-tabla">
                <thead>
                  <tr>
                    <th>Cancha</th>
                    <th>Superficie</th>
                    <th>Horario</th>
                    <th>Precio</th>
                    <th>Estado</th>
                    <th aria-label="Acciones" />
                  </tr>
                </thead>
                <tbody>
                  {canchas.map((cancha) => {
                    const procesando = procesandoId === cancha._id;

                    return (
                      <tr key={cancha._id}>
                        <td data-label="Cancha" className="admin-tabla__principal">
                          <div className="canchas-admin__cancha">
                            <img src={cancha.imagen} alt="" className="canchas-admin__foto" />
                            <div>
                              <b>{cancha.nombre}</b>
                              <span className="admin-tabla__secundario">{nombreTipo(cancha.tipo)}</span>
                            </div>
                          </div>
                        </td>
                        <td data-label="Superficie">
                          <span>
                            {nombreSuperficie(cancha.superficie)}
                            <span className="admin-tabla__secundario">{cancha.techada ? 'Techada' : 'Al aire libre'}</span>
                          </span>
                        </td>
                        <td data-label="Horario">{cancha.apertura} a {cancha.cierre} hs</td>
                        <td data-label="Precio">{formatearPrecio(cancha.precioHora)}</td>
                        <td data-label="Estado">
                          <span className={`pastilla ${cancha.activa ? 'pastilla--verde' : 'pastilla--gris'}`}>
                            {cancha.activa ? 'Activa' : 'Inactiva'}
                          </span>
                        </td>
                        <td className="admin-tabla__acciones">
                          <div className="admin-acciones">
                            <button
                              type="button"
                              className="admin-accion"
                              aria-label="Editar"
                              title="Editar"
                              disabled={procesando}
                              onClick={() => setFormulario({ abierto: true, cancha })}
                            >
                              <FaPen />
                              <span>Editar</span>
                            </button>
                            <button
                              type="button"
                              className="admin-accion"
                              aria-label={cancha.activa ? 'Desactivar' : 'Activar'}
                              title={cancha.activa ? 'Desactivar' : 'Activar'}
                              disabled={procesando}
                              onClick={() => cambiarEstado(cancha)}
                            >
                              {cancha.activa ? <FaToggleOn /> : <FaToggleOff />}
                              <span>{cancha.activa ? 'Desactivar' : 'Activar'}</span>
                            </button>
                            <button
                              type="button"
                              className="admin-accion admin-accion--peligro"
                              aria-label="Eliminar"
                              title="Eliminar"
                              disabled={procesando}
                              onClick={() => eliminar(cancha)}
                            >
                              <FaTrashAlt />
                              <span>Eliminar</span>
                            </button>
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

      {formulario.abierto && (
        <FormularioCancha
          cancha={formulario.cancha}
          onCerrar={cerrarFormulario}
          onGuardada={canchaGuardada}
        />
      )}
    </>
  );
};

export default AdminCanchas;