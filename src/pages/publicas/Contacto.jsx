import { useForm, useWatch } from 'react-hook-form';
import { FaWhatsapp, FaEnvelope, FaMapMarkerAlt, FaRegClock, FaPaperPlane } from 'react-icons/fa';
import { alerta } from '../../helpers/alertas';
import { datosContacto, linkWhatsapp } from '../../helpers/contacto';
import './Contacto.css';

const canales = [
  {
    icono: FaWhatsapp,
    titulo: 'WhatsApp',
    texto: datosContacto.telefono,
    enlace: linkWhatsapp('Hola FutZone, quiero hacer una consulta.')
  },
  {
    icono: FaEnvelope,
    titulo: 'Email',
    texto: datosContacto.email,
    enlace: `mailto:${datosContacto.email}`
  },
  {
    icono: FaMapMarkerAlt,
    titulo: 'Dirección',
    texto: datosContacto.direccion
  },
  {
    icono: FaRegClock,
    titulo: 'Horario',
    texto: datosContacto.horario
  }
];

const valoresIniciales = { nombre: '', email: '', asunto: 'Reservas', mensaje: '' };

const Contacto = () => {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors }
  } = useForm({ defaultValues: valoresIniciales });

  const mensaje = useWatch({ control, name: 'mensaje' }) || '';

  const enviar = (datos) => {
    const texto = `Hola FutZone, soy ${datos.nombre.trim()} (${datos.email.trim()}).\nConsulta sobre: ${datos.asunto}\n\n${datos.mensaje.trim()}`;

    window.open(linkWhatsapp(texto), '_blank', 'noopener');
    reset(valoresIniciales);
    alerta.fire({ icon: 'success', title: 'Te abrimos WhatsApp con tu mensaje listo para enviar.' });
  };

  return (
    <section className="contenedor">
      <h1 className="titulo-seccion">Contacto</h1>
      <p className="contacto__intro">¿Tenés una consulta sobre reservas, la tienda o el torneo? Escribinos y te respondemos a la brevedad.</p>

      <div className="contacto">
        <div className="contacto__canales">
          {canales.map(({ icono: Icono, titulo, texto, enlace }) => {
            const contenido = (
              <>
                <span className="contacto__icono">
                  <Icono />
                </span>
                <span>
                  <b>{titulo}</b>
                  <span className="contacto__dato">{texto}</span>
                </span>
              </>
            );

            return enlace ? (
              <a key={titulo} href={enlace} target="_blank" rel="noreferrer" className="contacto__canal contacto__canal--enlace">
                {contenido}
              </a>
            ) : (
              <div key={titulo} className="contacto__canal">
                {contenido}
              </div>
            );
          })}
        </div>

        <form className="contacto__formulario" onSubmit={handleSubmit(enviar)} noValidate>
          <div className="contacto__fila">
            <div className="admin-campo">
              <label htmlFor="contacto-nombre">Nombre</label>
              <input
                id="contacto-nombre"
                type="text"
                placeholder="Tu nombre"
                {...register('nombre', {
                  required: 'El nombre es obligatorio.',
                  validate: (valor) => {
                    const largo = valor.trim().length;
                    return (largo >= 2 && largo <= 50) || 'El nombre debe tener entre 2 y 50 caracteres.';
                  },
                  pattern: { value: /^[\p{L} ]+$/u, message: 'El nombre solo puede tener letras.' }
                })}
              />
              {errors.nombre && <span className="contacto__error">{errors.nombre.message}</span>}
            </div>

            <div className="admin-campo">
              <label htmlFor="contacto-email">Email</label>
              <input
                id="contacto-email"
                type="email"
                placeholder="tu@email.com"
                {...register('email', {
                  required: 'El email es obligatorio.',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: 'Ingresá un email válido.' },
                  maxLength: { value: 80, message: 'El email no puede superar los 80 caracteres.' }
                })}
              />
              {errors.email && <span className="contacto__error">{errors.email.message}</span>}
            </div>
          </div>

          <div className="admin-campo">
            <label htmlFor="contacto-asunto">Asunto</label>
            <select id="contacto-asunto" {...register('asunto')}>
              <option value="Reservas">Reservas</option>
              <option value="Tienda">Tienda</option>
              <option value="Torneo Regional NOA">Torneo Regional NOA</option>
              <option value="Otro">Otro</option>
            </select>
          </div>

          <div className="admin-campo">
            <label htmlFor="contacto-mensaje">Mensaje</label>
            <textarea
              id="contacto-mensaje"
              rows="5"
              maxLength="500"
              placeholder="Contanos en qué te podemos ayudar"
              {...register('mensaje', {
                validate: (valor) => {
                  const largo = valor.trim().length;
                  return (largo >= 10 && largo <= 500) || 'El mensaje debe tener entre 10 y 500 caracteres.';
                }
              })}
            />
            <div className="contacto__pie-campo">
              {errors.mensaje ? <span className="contacto__error">{errors.mensaje.message}</span> : <span />}
              <span className="contacto__contador">{mensaje.length}/500</span>
            </div>
          </div>

          <button type="submit" className="boton boton-verde contacto__enviar">
            <FaPaperPlane />
            Enviar por WhatsApp
          </button>
        </form>
      </div>
    </section>
  );
};

export default Contacto;