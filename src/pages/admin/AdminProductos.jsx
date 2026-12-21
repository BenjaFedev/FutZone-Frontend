
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FaPlus,
  FaPen,
  FaStar,
  FaTrashAlt,
  FaSearch,
  FaTimes,
  FaImage,
  FaUndo
} from 'react-icons/fa';
import api from '../../helpers/api';
import { TALLES, usaTalles } from '../../helpers/talles';
import './AdminProductos.css';

const categorias = [
  { valor: 'indumentaria', nombre: 'Indumentaria' },
  { valor: 'botines', nombre: 'Botines' },
  { valor: 'pelotas', nombre: 'Pelotas' },
  { valor: 'bebidas', nombre: 'Bebidas' },
  { valor: 'accesorios', nombre: 'Accesorios' }
];

const filtrosIniciales = {
  busqueda: '',
  categoria: '',
  destacado: '',
  stock: '',
  estado: 'activo'
};

const formatearPrecio = (precio) =>
  Number(precio || 0).toLocaleString('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  });

const nombreCategoria = (categoria) =>
  categorias.find((item) => item.valor === categoria)?.nombre || categoria;

const AdminProductos = () => {
  const [productos, setProductos] = useState([]);
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [procesandoId, setProcesandoId] = useState('');
  const [modal, setModal] = useState({ abierto: false, producto: null });

  const cargarProductos = useCallback(async () => {
    try {
      setCargando(true);
      setError('');

      const { data } = await api.get('/productos/admin');
      setProductos(data.productos || []);
    } catch (error) {
      setError(error.mensaje || 'No se pudieron cargar los productos.');
      setProductos([]);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  useEffect(() => {
    if (!modal.abierto) return undefined;

    const cerrarConEscape = (evento) => {
      if (evento.key === 'Escape') cerrarModal();
    };

    window.addEventListener('keydown', cerrarConEscape);
    return () => window.removeEventListener('keydown', cerrarConEscape);
  }, [modal.abierto]);

  const productosFiltrados = useMemo(() => {
    return productos.filter((producto) => {
      const busqueda = filtros.busqueda.trim().toLowerCase();

      if (
        busqueda &&
        !producto.nombre.toLowerCase().includes(busqueda)
      ) {
        return false;
      }

      if (filtros.categoria && producto.categoria !== filtros.categoria) {
        return false;
      }

      if (filtros.destacado === 'si' && !producto.destacado) {
        return false;
      }

      if (filtros.destacado === 'no' && producto.destacado) {
        return false;
      }

      if (filtros.stock === 'disponible' && producto.stock <= 0) {
        return false;
      }

      if (filtros.stock === 'agotado' && producto.stock > 0) {
        return false;
      }

      if (filtros.estado === 'activo' && !producto.activo) {
        return false;
      }

      if (filtros.estado === 'inactivo' && producto.activo) {
        return false;
      }

      return true;
    });
  }, [productos, filtros]);

  const productosActivos = productos.filter((producto) => producto.activo);
  const productosInactivos = productos.filter((producto) => !producto.activo);

  const totalStock = productosActivos.reduce(
    (total, producto) => total + Number(producto.stock || 0),
    0
  );

  const destacados = productosActivos.filter(
    (producto) => producto.destacado
  ).length;

  const agotados = productosActivos.filter(
    (producto) => producto.stock <= 0
  ).length;

  const cambiarFiltro = (evento) => {
    setFiltros((actuales) => ({
      ...actuales,
      [evento.target.name]: evento.target.value
    }));
  };

  const limpiarFiltros = () => setFiltros(filtrosIniciales);

  const cerrarModal = () => setModal({ abierto: false, producto: null });

  const productoGuardado = (producto, texto) => {
    setProductos((actuales) => {
      const existe = actuales.some((item) => item._id === producto._id);

      if (existe) {
        return actuales.map((item) =>
          item._id === producto._id ? producto : item
        );
      }

      return [producto, ...actuales];
    });

    cerrarModal();
    setMensaje(texto || 'Producto guardado correctamente.');
    setError('');
  };

  const cambiarDestacado = async (producto) => {
    const nuevoEstado = !producto.destacado;

    setProcesandoId(producto._id);
    setMensaje('');
    setError('');

    try {
      const { data } = await api.patch(
        `/productos/${producto._id}/destacado`,
        { destacado: nuevoEstado }
      );

      setProductos((actuales) =>
        actuales.map((item) =>
          item._id === producto._id ? data.producto : item
        )
      );

      setMensaje(data.mensaje || 'Destacado actualizado correctamente.');
    } catch (error) {
      setError(error.mensaje || 'No se pudo actualizar el destacado.');
    } finally {
      setProcesandoId('');
    }
  };

  const eliminarProducto = async (producto) => {
    const confirmado = window.confirm(
      `¿Dar de baja "${producto.nombre}"?\n\nEl producto dejará de aparecer en la tienda.`
    );

    if (!confirmado) return;

    setProcesandoId(producto._id);
    setMensaje('');
    setError('');

    try {
      const { data } = await api.delete(`/productos/${producto._id}`);

      setProductos((actuales) =>
        actuales.map((item) =>
          item._id === producto._id
            ? { ...item, activo: false }
            : item
        )
      );

      setMensaje(data.mensaje || 'Producto dado de baja correctamente.');
    } catch (error) {
      setError(error.mensaje || 'No se pudo dar de baja el producto.');
    } finally {
      setProcesandoId('');
    }
  };

  const reactivarProducto = async (producto) => {
    const confirmado = window.confirm(
      `¿Reactivar "${producto.nombre}"?\n\nEl producto volverá a estar disponible en la tienda.`
    );

    if (!confirmado) return;

    setProcesandoId(producto._id);
    setMensaje('');
    setError('');

    try {
      const { data } = await api.patch(
        `/productos/${producto._id}/reactivar`
      );

      setProductos((actuales) =>
        actuales.map((item) =>
          item._id === producto._id ? data.producto : item
        )
      );

      setMensaje(data.mensaje || 'Producto reactivado correctamente.');
    } catch (error) {
      setError(error.mensaje || 'No se pudo reactivar el producto.');
    } finally {
      setProcesandoId('');
    }
  };

  return (
    <main className="admin-productos">
      <div className="admin-productos__contenedor">
        <header className="admin-productos__encabezado">
          <div>
            <span className="admin-productos__eyebrow">
              Panel administrador
            </span>
            <h1>Productos</h1>
            <p>Administrá el catálogo, los precios y el stock de FutZone.</p>
          </div>

          <button
            className="productos-boton productos-boton--verde"
            type="button"
            onClick={() => setModal({ abierto: true, producto: null })}
          >
            <FaPlus />
            Nuevo producto
          </button>
        </header>

        <section className="productos-resumen">
          <article className="productos-resumen__card">
            <span>Productos activos</span>
            <strong>{productosActivos.length}</strong>
          </article>

          <article className="productos-resumen__card">
            <span>Productos inactivos</span>
            <strong>{productosInactivos.length}</strong>
          </article>

          <article className="productos-resumen__card">
            <span>Unidades en stock</span>
            <strong>{totalStock.toLocaleString('es-AR')}</strong>
          </article>

          <article className="productos-resumen__card productos-resumen__card--alerta">
            <span>Sin stock</span>
            <strong>{agotados}</strong>
          </article>
        </section>

        <form
          className="productos-filtros"
          onSubmit={(evento) => evento.preventDefault()}
        >
          <label className="productos-campo productos-campo--busqueda">
            <span>Buscar producto</span>
            <div className="productos-busqueda">
              <FaSearch aria-hidden="true" />
              <input
                type="search"
                name="busqueda"
                placeholder="Nombre del producto..."
                value={filtros.busqueda}
                onChange={cambiarFiltro}
              />
            </div>
          </label>

          <label className="productos-campo">
            <span>Estado</span>
            <select
              name="estado"
              value={filtros.estado}
              onChange={cambiarFiltro}
            >
              <option value="activo">Activos</option>
              <option value="inactivo">Inactivos</option>
              <option value="todos">Todos</option>
            </select>
          </label>

          <label className="productos-campo">
            <span>Categoría</span>
            <select
              name="categoria"
              value={filtros.categoria}
              onChange={cambiarFiltro}
            >
              <option value="">Todas las categorías</option>
              {categorias.map((categoria) => (
                <option key={categoria.valor} value={categoria.valor}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </label>

          <label className="productos-campo">
            <span>Destacados</span>
            <select
              name="destacado"
              value={filtros.destacado}
              onChange={cambiarFiltro}
            >
              <option value="">Todos</option>
              <option value="si">Destacados</option>
              <option value="no">No destacados</option>
            </select>
          </label>

          <label className="productos-campo">
            <span>Stock</span>
            <select
              name="stock"
              value={filtros.stock}
              onChange={cambiarFiltro}
            >
              <option value="">Todos</option>
              <option value="disponible">Con stock</option>
              <option value="agotado">Sin stock</option>
            </select>
          </label>

          <button
            className="productos-boton productos-boton--borde"
            type="button"
            onClick={limpiarFiltros}
          >
            Limpiar
          </button>
        </form>

        {mensaje && (
          <div
            className="productos-mensaje productos-mensaje--exito"
            role="status"
          >
            {mensaje}
          </div>
        )}

        {error && (
          <div className="productos-mensaje productos-mensaje--error" role="alert">
            {error}
            <button type="button" onClick={cargarProductos}>
              Reintentar
            </button>
          </div>
        )}

        {cargando ? (
          <div className="productos-estado" role="status">
            <span className="productos-spinner" aria-hidden="true" />
            <p>Cargando productos...</p>
          </div>
        ) : productosFiltrados.length === 0 ? (
          <div className="productos-estado productos-estado--vacio">
            <FaSearch />
            <h2>
              {productos.length === 0
                ? 'Todavía no hay productos'
                : 'No encontramos productos'}
            </h2>
            <p>
              {productos.length === 0
                ? 'Creá el primer producto para empezar a completar la tienda.'
                : 'Probá modificar los filtros o la búsqueda.'}
            </p>
            {productos.length > 0 && (
              <button
                className="productos-boton productos-boton--borde"
                type="button"
                onClick={limpiarFiltros}
              >
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="productos-tabla-info">
              <span>
                <strong>{productosFiltrados.length}</strong>{' '}
                {productosFiltrados.length === 1
                  ? 'producto encontrado'
                  : 'productos encontrados'}
              </span>
              <span>
                {filtros.estado === 'activo'
                  ? 'Mostrando productos activos'
                  : filtros.estado === 'inactivo'
                    ? 'Mostrando productos inactivos'
                    : 'Mostrando todos los productos'}
              </span>
            </div>

            <div className="productos-tabla-contenedor">
              <table className="productos-tabla">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Estado</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Destacado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {productosFiltrados.map((producto) => {
                    const procesando = procesandoId === producto._id;

                    return (
                      <tr
                        key={producto._id}
                        className={!producto.activo ? 'productos-fila--inactiva' : ''}
                      >
                        <td>
                          <div className="productos-tabla__producto">
                            {producto.imagen ? (
                              <img
                                src={producto.imagen}
                                alt={producto.nombre}
                                className="productos-tabla__imagen"
                              />
                            ) : (
                              <div className="productos-tabla__sin-imagen">
                                <FaImage />
                              </div>
                            )}

                            <div className="productos-tabla__nombre">
                              <strong>{producto.nombre}</strong>
                              <span>
                                {producto.descripcion || 'Sin descripción'}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`productos-estado-badge ${
                              producto.activo
                                ? 'productos-estado-badge--activo'
                                : 'productos-estado-badge--inactivo'
                            }`}
                          >
                            {producto.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>

                        <td>
                          <span className="productos-categoria">
                            {nombreCategoria(producto.categoria)}
                          </span>
                        </td>

                        <td className="productos-tabla__precio">
                          {formatearPrecio(producto.precio)}
                        </td>

                        <td>
                          <span
                            className={`productos-stock ${
                              producto.stock > 0
                                ? 'productos-stock--disponible'
                                : 'productos-stock--agotado'
                            }`}
                          >
                            {producto.stock > 0
                              ? `${producto.stock} unidades`
                              : 'Sin stock'}
                          </span>
                          {usaTalles(producto.categoria) && (
                            <small className="productos-talles-resumen">
                              {TALLES[producto.categoria]
                                .map((talle) => `${talle}: ${producto.stockTalles?.[talle] ?? 0}`)
                                .join(' · ')}
                            </small>
                          )}
                        </td>

                        <td>
                          <span
                            className={`productos-destacado ${
                              producto.destacado
                                ? 'productos-destacado--si'
                                : 'productos-destacado--no'
                            }`}
                          >
                            <FaStar />
                            {producto.destacado ? 'Sí' : 'No'}
                          </span>
                        </td>

                        <td>
                          <div className="productos-acciones">
                            <button
                              className="productos-accion"
                              type="button"
                              title="Editar producto"
                              aria-label={`Editar ${producto.nombre}`}
                              disabled={procesando}
                              onClick={() =>
                                setModal({ abierto: true, producto })
                              }
                            >
                              <FaPen />
                              <span>Editar</span>
                            </button>

                            <button
                              className={`productos-accion ${
                                producto.destacado
                                  ? 'productos-accion--destacado'
                                  : ''
                              }`}
                              type="button"
                              title={
                                producto.destacado
                                  ? 'Quitar destacado'
                                  : 'Marcar destacado'
                              }
                              aria-label={
                                producto.destacado
                                  ? `Quitar destacado a ${producto.nombre}`
                                  : `Destacar ${producto.nombre}`
                              }
                              disabled={procesando}
                              onClick={() => cambiarDestacado(producto)}
                            >
                              <FaStar />
                              <span>
                                {producto.destacado ? 'Quitar' : 'Destacar'}
                              </span>
                            </button>

                            {producto.activo ? (
                              <button
                                className="productos-accion productos-accion--peligro"
                                type="button"
                                title="Dar de baja"
                                aria-label={`Dar de baja ${producto.nombre}`}
                                disabled={procesando}
                                onClick={() => eliminarProducto(producto)}
                              >
                                <FaTrashAlt />
                                <span>Baja</span>
                              </button>
                            ) : (
                              <button
                                className="productos-accion productos-accion--reactivar"
                                type="button"
                                title="Reactivar producto"
                                aria-label={`Reactivar ${producto.nombre}`}
                                disabled={procesando}
                                onClick={() => reactivarProducto(producto)}
                              >
                                <FaUndo />
                                <span>
                                  {procesando ? 'Procesando...' : 'Reactivar'}
                                </span>
                              </button>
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

      {modal.abierto && (
        <FormularioProducto
          producto={modal.producto}
          onCerrar={cerrarModal}
          onGuardado={productoGuardado}
        />
      )}
    </main>
  );
};

const FormularioProducto = ({ producto, onCerrar, onGuardado }) => {
  const editando = Boolean(producto);

  const [datos, setDatos] = useState({
    nombre: producto?.nombre || '',
    descripcion: producto?.descripcion || '',
    precio: producto?.precio ?? '',
    stock: producto?.stock ?? 0,
    categoria: producto?.categoria || 'indumentaria',
    destacado: producto?.destacado || false
  });

  const [stockTalles, setStockTalles] = useState(() => ({ ...(producto?.stockTalles || {}) }));
  const tieneTalles = usaTalles(datos.categoria);
  const tallesCategoria = TALLES[datos.categoria] || [];
  const totalTalles = tallesCategoria.reduce(
    (total, talle) => total + Number(stockTalles[talle] || 0),
    0
  );

  const [imagen, setImagen] = useState(null);
  const [vistaPrevia, setVistaPrevia] = useState(producto?.imagen || '');
  const [errorImagen, setErrorImagen] = useState('');
  const [errorGeneral, setErrorGeneral] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    return () => {
      if (vistaPrevia.startsWith('blob:')) {
        URL.revokeObjectURL(vistaPrevia);
      }
    };
  }, [vistaPrevia]);

  const cambiarCampo = (evento) => {
    const { name, value, type, checked } = evento.target;

    setDatos((actuales) => ({
      ...actuales,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const cambiarStockTalle = (talle, valor) => {
    setStockTalles((actuales) => ({ ...actuales, [talle]: valor }));
  };

  const cambiarImagen = (evento) => {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;

    const formatosPermitidos = ['image/jpeg', 'image/png', 'image/webp'];

    if (!formatosPermitidos.includes(archivo.type)) {
      setErrorImagen('Formato no permitido. Usá JPG, PNG o WEBP.');
      evento.target.value = '';
      return;
    }

    if (archivo.size > 2 * 1024 * 1024) {
      setErrorImagen('La imagen no puede superar los 2 MB.');
      evento.target.value = '';
      return;
    }

    setErrorImagen('');
    setImagen(archivo);
    setVistaPrevia(URL.createObjectURL(archivo));
  };

  const guardar = async (evento) => {
    evento.preventDefault();
    setErrorGeneral('');
    setErrorImagen('');

    if (datos.nombre.trim().length < 3) {
      setErrorGeneral('El nombre debe tener al menos 3 caracteres.');
      return;
    }

    if (datos.descripcion.trim().length < 10) {
      setErrorGeneral('La descripción debe tener al menos 10 caracteres.');
      return;
    }

    if (Number(datos.precio) <= 0 || !Number.isFinite(Number(datos.precio))) {
      setErrorGeneral('Ingresá un precio válido mayor a cero.');
      return;
    }

    if (
      !tieneTalles &&
      (!Number.isInteger(Number(datos.stock)) || Number(datos.stock) < 0)
    ) {
      setErrorGeneral('El stock debe ser un número entero mayor o igual a cero.');
      return;
    }

    const talleInvalido = tieneTalles && tallesCategoria.find((talle) => {
      const valor = Number(stockTalles[talle] || 0);
      return !Number.isInteger(valor) || valor < 0;
    });

    if (talleInvalido) {
      setErrorGeneral(`El stock del talle ${talleInvalido} debe ser un número entero mayor o igual a cero.`);
      return;
    }

    const formData = new FormData();

    Object.entries(datos).forEach(([campo, valor]) => {
      if (campo === 'stock' && tieneTalles) return;
      formData.append(campo, String(valor));
    });

    if (tieneTalles) {
      const stockPorTalle = Object.fromEntries(
        tallesCategoria.map((talle) => [talle, Number(stockTalles[talle] || 0)])
      );

      formData.append('stockTalles', JSON.stringify(stockPorTalle));
    }

    if (imagen) {
      formData.append('imagen', imagen);
    }

    setGuardando(true);

    try {
      const respuesta = editando
        ? await api.put(`/productos/${producto._id}`, formData)
        : await api.post('/productos', formData);

      onGuardado(
        respuesta.data.producto,
        respuesta.data.mensaje || 'Producto guardado correctamente.'
      );
    } catch (error) {
      if (error.errores?.length) {
        setErrorGeneral(error.errores.map((item) => item.mensaje).join(' '));
      } else {
        setErrorGeneral(error.mensaje || 'No se pudo guardar el producto.');
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div
      className="productos-modal-fondo"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget && !guardando) {
          onCerrar();
        }
      }}
    >
      <section
        className="productos-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="productos-modal-titulo"
      >
        <header className="productos-modal__encabezado">
          <div>
            <span className="admin-productos__eyebrow">
              {editando ? 'Editar catálogo' : 'Nuevo ingreso'}
            </span>
            <h2 id="productos-modal-titulo">
              {editando ? 'Editar producto' : 'Crear producto'}
            </h2>
          </div>

          <button
            className="productos-modal__cerrar"
            type="button"
            aria-label="Cerrar formulario"
            onClick={onCerrar}
            disabled={guardando}
          >
            <FaTimes />
          </button>
        </header>

        <form className="productos-modal__formulario" onSubmit={guardar}>
          {errorGeneral && (
            <div className="productos-mensaje productos-mensaje--error" role="alert">
              {errorGeneral}
            </div>
          )}

          <div className="productos-form-grilla">
            <label className="productos-campo productos-form__ancho">
              <span>Nombre del producto *</span>
              <input
                name="nombre"
                type="text"
                maxLength="80"
                minLength="3"
                required
                value={datos.nombre}
                onChange={cambiarCampo}
                placeholder="Ej: Camiseta FutZone"
              />
            </label>

            <label className="productos-campo">
              <span>Categoría *</span>
              <select
                name="categoria"
                required
                value={datos.categoria}
                onChange={cambiarCampo}
              >
                {categorias.map((categoria) => (
                  <option key={categoria.valor} value={categoria.valor}>
                    {categoria.nombre}
                  </option>
                ))}
              </select>
            </label>

            <label className="productos-campo">
              <span>Precio (ARS) *</span>
              <input
                name="precio"
                type="number"
                min="1"
                step="0.01"
                required
                value={datos.precio}
                onChange={cambiarCampo}
                placeholder="15000"
              />
            </label>

            {tieneTalles ? (
              <div className="productos-campo productos-form__ancho">
                <span>Stock por talle * <b className="productos-talles__total">Total: {totalTalles}</b></span>
                <div className="productos-talles">
                  {tallesCategoria.map((talle) => (
                    <label key={talle} className="productos-talles__item">
                      <span>{talle}</span>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        inputMode="numeric"
                        aria-label={`Stock del talle ${talle}`}
                        value={stockTalles[talle] ?? 0}
                        onChange={(evento) => cambiarStockTalle(talle, evento.target.value)}
                      />
                    </label>
                  ))}
                </div>
              </div>
            ) : (
              <label className="productos-campo">
                <span>Stock *</span>
                <input
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={datos.stock}
                  onChange={cambiarCampo}
                />
              </label>
            )}

            <label className="productos-campo productos-form__ancho">
              <span>Descripción *</span>
              <textarea
                name="descripcion"
                rows="4"
                minLength="10"
                maxLength="500"
                required
                value={datos.descripcion}
                onChange={cambiarCampo}
                placeholder="Describí el producto, sus características y materiales..."
              />
              <small>{datos.descripcion.length}/500 caracteres</small>
            </label>

            <div className="productos-campo productos-form__ancho">
              <span>Imagen (opcional)</span>
              <label className="productos-form__imagen">
                {vistaPrevia ? (
                  <img src={vistaPrevia} alt="Vista previa del producto" />
                ) : (
                  <span className="productos-form__sin-imagen">
                    <FaImage />
                    Elegí una imagen JPG, PNG o WEBP de hasta 2 MB
                  </span>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={cambiarImagen}
                />
              </label>

              {errorImagen && (
                <small className="productos-form__error">{errorImagen}</small>
              )}
            </div>

            <label className="productos-form__destacado productos-form__ancho">
              <input
                type="checkbox"
                name="destacado"
                checked={datos.destacado}
                onChange={cambiarCampo}
              />
              <span>
                <FaStar />
                Mostrar este producto como destacado en la tienda
              </span>
            </label>
          </div>

          <footer className="productos-modal__pie">
            <button
              className="productos-boton productos-boton--borde"
              type="button"
              onClick={onCerrar}
              disabled={guardando}
            >
              Cancelar
            </button>

            <button
              className="productos-boton productos-boton--verde"
              type="submit"
              disabled={guardando}
            >
              {guardando
                ? 'Guardando...'
                : editando
                  ? 'Guardar cambios'
                  : 'Crear producto'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
};

export default AdminProductos;
