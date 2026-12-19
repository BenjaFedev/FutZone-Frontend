import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { FaTimes, FaImage } from 'react-icons/fa';
import api from '../../helpers/api';
import './FormularioCancha.css';

const horas = Array.from({ length: 24 }, (_, hora) => `${String(hora).padStart(2, '0')}:00`);
const formatosImagen = ['image/jpeg', 'image/png', 'image/webp'];
const pesoMaximo = 2 * 1024 * 1024;

const valoresIniciales = (cancha) => ({
  nombre: cancha?.nombre || '',
  tipo: cancha?.tipo || 'F5',
  superficie: cancha?.superficie || 'sintetico',
  precioHora: cancha?.precioHora || '',
  apertura: cancha?.apertura || '09:00',
  cierre: cancha?.cierre || '23:00',
  techada: cancha?.techada || false,
  descripcion: cancha?.descripcion || ''
});

const FormularioCancha = ({ cancha, onCerrar, onGuardada }) => {
  const editando = Boolean(cancha);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting }
  } = useForm({ defaultValues: valoresIniciales(cancha) });

  const descripcion = useWatch({ control, name: 'descripcion' }) || '';

  const [imagen, setImagen] = useState(null);
  const [vistaPrevia, setVistaPrevia] = useState(cancha?.imagen || '');
  const [errorImagen, setErrorImagen] = useState('');
  const [errorGeneral, setErrorGeneral] = useState('');

  useEffect(() => {
    const cerrarConEscape = (e) => {
      if (e.key === 'Escape') onCerrar();
    };

    document.addEventListener('keydown', cerrarConEscape);
    return () => document.removeEventListener('keydown', cerrarConEscape);
  }, [onCerrar]);

  useEffect(() => {
    return () => {
      if (vistaPrevia.startsWith('blob:')) URL.revokeObjectURL(vistaPrevia);
    };
  }, [vistaPrevia]);

  const cambiarImagen = (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;

    if (!formatosImagen.includes(archivo.type)) {
      setErrorImagen('Formato no permitido. Usá JPG, PNG o WEBP.');
      e.target.value = '';
      return;
    }

    if (archivo.size > pesoMaximo) {
      setErrorImagen('La imagen no puede superar los 2 MB.');
      e.target.value = '';
      return;
    }

    setErrorImagen('');
    setImagen(archivo);
    setVistaPrevia(URL.createObjectURL(archivo));
  };

  const guardar = async (datos) => {
    setErrorGeneral('');

    if (!editando && !imagen) {
      setErrorImagen('La imagen es obligatoria.');
      return;
    }

    const formData = new FormData();
    Object.entries(datos).forEach(([campo, valor]) => formData.append(campo, String(valor)));
    if (imagen) formData.append('imagen', imagen);

    try {
      const { data } = editando
        ? await api.put(`/canchas/${cancha._id}`, formData)
        : await api.post('/canchas', formData);

      onGuardada(data.cancha, data.mensaje);
    } catch (error) {
      if (error.errores?.length) {
        error.errores.forEach(({ campo, mensaje }) => {
          if (campo === 'imagen') setErrorImagen(mensaje);
          else setError(campo, { message: mensaje });
        });
      } else {
        setErrorGeneral(error.mensaje);
      }
    }
  };

  return (
    <div className="formulario-cancha" role="dialog" aria-modal="true" aria-label={editando ? 'Editar cancha' : 'Nueva cancha'} onClick={onCerrar}>
      <form className="formulario-cancha__caja" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit(guardar)} noValidate>
        <div className="formulario-cancha__encabezado">
          <h2 className="formulario-cancha__titulo">{editando ? `Editar ${cancha.nombre}` : 'Nueva cancha'}</h2>
          <button type="button" className="admin-accion" aria-label="Cerrar" onClick={onCerrar}>
            <FaTimes />
          </button>
        </div>

        {errorGeneral && <p className="mensaje mensaje-error">{errorGeneral}</p>}

        <div className="formulario-cancha__grilla">
          <div className="admin-campo formulario-cancha__ancho">
            <label htmlFor="cancha-nombre">Nombre</label>
            <input
              id="cancha-nombre"
              type="text"
              placeholder="Ej: Cancha 2 Techada"
              {...register('nombre', {
                required: 'El nombre es obligatorio.',
                validate: (valor) => {
                  const largo = valor.trim().length;
                  return (largo >= 3 && largo <= 50) || 'El nombre debe tener entre 3 y 50 caracteres.';
                }
              })}
            />
            {errors.nombre && <span className="formulario-cancha__error">{errors.nombre.message}</span>}
          </div>

          <div className="admin-campo">
            <label htmlFor="cancha-tipo">Tipo</label>
            <select id="cancha-tipo" {...register('tipo')}>
              <option value="F5">Fútbol 5</option>
              <option value="F7">Fútbol 7</option>
              <option value="F11">Fútbol 11</option>
            </select>
          </div>

          <div className="admin-campo">
            <label htmlFor="cancha-superficie">Superficie</label>
            <select id="cancha-superficie" {...register('superficie')}>
              <option value="sintetico">Sintético</option>
              <option value="cesped">Natural</option>
            </select>
          </div>

          <div className="admin-campo">
            <label htmlFor="cancha-precio">Precio por hora</label>
            <input
              id="cancha-precio"
              type="number"
              min="1"
              step="500"
              inputMode="numeric"
              placeholder="30000"
              {...register('precioHora', {
                required: 'El precio es obligatorio.',
                min: { value: 1, message: 'El precio debe ser mayor a 0.' }
              })}
            />
            {errors.precioHora && <span className="formulario-cancha__error">{errors.precioHora.message}</span>}
          </div>

          <div className="admin-campo formulario-cancha__techada">
            <span className="formulario-cancha__etiqueta">Cubierta</span>
            <label className="formulario-cancha__interruptor">
              <input type="checkbox" {...register('techada')} />
              <span>Techada</span>
            </label>
          </div>

          <div className="admin-campo">
            <label htmlFor="cancha-apertura">Abre</label>
            <select id="cancha-apertura" {...register('apertura')}>
              {horas.map((hora) => <option key={hora} value={hora}>{hora}</option>)}
            </select>
          </div>

          <div className="admin-campo">
            <label htmlFor="cancha-cierre">Cierra</label>
            <select
              id="cancha-cierre"
              {...register('cierre', {
                validate: (cierre, valores) => cierre > valores.apertura || 'El cierre debe ser posterior a la apertura.'
              })}
            >
              {horas.map((hora) => <option key={hora} value={hora}>{hora}</option>)}
            </select>
            {errors.cierre && <span className="formulario-cancha__error">{errors.cierre.message}</span>}
          </div>

          <div className="admin-campo formulario-cancha__ancho">
            <label htmlFor="cancha-descripcion">Descripción</label>
            <textarea
              id="cancha-descripcion"
              rows="3"
              maxLength="500"
              placeholder="Iluminación LED, vestuarios, estacionamiento..."
              {...register('descripcion', {
                validate: (valor) => {
                  const largo = valor.trim().length;
                  return (largo >= 10 && largo <= 500) || 'La descripción debe tener entre 10 y 500 caracteres.';
                }
              })}
            />
            <div className="formulario-cancha__pie-campo">
              {errors.descripcion
                ? <span className="formulario-cancha__error">{errors.descripcion.message}</span>
                : <span />}
              <span className="formulario-cancha__contador">{descripcion.length}/500</span>
            </div>
          </div>

          <div className="admin-campo formulario-cancha__ancho">
            <span className="formulario-cancha__etiqueta">Foto {editando && '(opcional, solo si querés cambiarla)'}</span>
            <label className="formulario-cancha__imagen">
              {vistaPrevia ? (
                <img src={vistaPrevia} alt="Vista previa de la cancha" />
              ) : (
                <span className="formulario-cancha__sin-imagen">
                  <FaImage />
                  Elegí una foto (JPG, PNG o WEBP, hasta 2 MB)
                </span>
              )}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={cambiarImagen} />
            </label>
            {vistaPrevia && <span className="formulario-cancha__ayuda">Tocá la foto para cambiarla.</span>}
            {errorImagen && <span className="formulario-cancha__error">{errorImagen}</span>}
          </div>
        </div>

        <div className="formulario-cancha__botones">
          <button type="button" className="boton boton-borde" onClick={onCerrar}>Cancelar</button>
          <button type="submit" className="boton boton-verde" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : editando ? 'Guardar cambios' : 'Crear cancha'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FormularioCancha;