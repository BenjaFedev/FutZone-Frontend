
import { useState } from 'react';
import { Alert, Button, Container, Form, Spinner } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import api from '../../helpers/api';

const MiCuenta = () => {
  const { usuario, actualizarUsuario } = useAuth();

  const [nombre, setNombre] = useState(usuario?.nombre || '');
  const [apellido, setApellido] = useState(usuario?.apellido || '');
  const [email, setEmail] = useState(usuario?.email || '');
  const [passwordActual, setPasswordActual] = useState('');
  const [passwordNueva, setPasswordNueva] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [validado, setValidado] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');
    setValidado(true);

    const formulario = e.currentTarget;

    if (!formulario.checkValidity()) return;

    const nombreLimpio = nombre.trim();
    const apellidoLimpio = apellido.trim();
    const emailLimpio = email.trim().toLowerCase();

    if (nombreLimpio.length < 2 || apellidoLimpio.length < 2) {
      setError('El nombre y apellido deben tener al menos 2 caracteres.');
      return;
    }

    const cambiaPassword = Boolean(
      passwordActual || passwordNueva || confirmarPassword
    );

    if (cambiaPassword) {
      if (!passwordActual) {
        setError('Ingresá tu contraseña actual para cambiarla.');
        return;
      }

      if (passwordNueva.length < 8 || passwordNueva.length > 40) {
        setError('La nueva contraseña debe tener entre 8 y 40 caracteres.');
        return;
      }

      if (passwordNueva !== confirmarPassword) {
        setError('La nueva contraseña y su confirmación no coinciden.');
        return;
      }

      if (passwordActual === passwordNueva) {
        setError('La nueva contraseña debe ser diferente a la actual.');
        return;
      }
    }

    setCargando(true);

    try {
      const respuesta = await api.patch('/usuarios/mi-cuenta', {
        nombre: nombreLimpio,
        apellido: apellidoLimpio,
        email: emailLimpio,
        ...(cambiaPassword ? { passwordActual, passwordNueva } : {})
      });

      if (respuesta.data.usuario) {
        actualizarUsuario(respuesta.data.usuario);
        setNombre(respuesta.data.usuario.nombre || '');
        setApellido(respuesta.data.usuario.apellido || '');
        setEmail(respuesta.data.usuario.email || '');
      }

      setPasswordActual('');
      setPasswordNueva('');
      setConfirmarPassword('');
      setValidado(false);

      setMensaje(
        respuesta.data.mensaje ||
        'Los datos de tu cuenta se actualizaron correctamente.'
      );
    } catch (err) {
      setError(
        err.response?.data?.mensaje ||
        err.mensaje ||
        'No se pudieron actualizar los datos.'
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <Container className="fz-mi-cuenta py-5">
      <div className="fz-mi-cuenta__encabezado">
        <span className="fz-mi-cuenta__etiqueta">MI PERFIL</span>
        <h1>Mi cuenta</h1>
        <p>
          Administrá tus datos personales y mantené segura tu cuenta de FutZone.
        </p>
      </div>

      <div className="fz-mi-cuenta__card">
        {mensaje && <Alert variant="success">{mensaje}</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}

        <Form noValidate validated={validado} onSubmit={handleSubmit}>
          <section className="fz-mi-cuenta__seccion">
            <h2>Datos personales</h2>
            <p>Actualizá la información de tu perfil.</p>

            <Form.Group className="mb-3">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                minLength={2}
                maxLength={50}
                pattern=".*\S.*"
                required
              />
              <Form.Control.Feedback type="invalid">
                Ingresá un nombre de entre 2 y 50 caracteres.
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Apellido</Form.Label>
              <Form.Control
                type="text"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                minLength={2}
                maxLength={50}
                pattern=".*\S.*"
                required
              />
              <Form.Control.Feedback type="invalid">
                Ingresá un apellido de entre 2 y 50 caracteres.
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Correo electrónico</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={254}
                required
              />
              <Form.Control.Feedback type="invalid">
                Ingresá un correo electrónico válido.
              </Form.Control.Feedback>
              <Form.Text>
                Si cambiás tu email, el servidor deberá verificar la nueva dirección.
              </Form.Text>
            </Form.Group>
          </section>

          <section className="fz-mi-cuenta__seccion fz-mi-cuenta__seccion--password">
            <h2>Seguridad</h2>
            <p>
              Cambiá tu contraseña cuando lo necesites. Dejá los campos vacíos
              si querés conservar la actual.
            </p>

            <Form.Group className="mb-3">
              <Form.Label>Contraseña actual</Form.Label>
              <Form.Control
                type="password"
                value={passwordActual}
                onChange={(e) => setPasswordActual(e.target.value)}
                autoComplete="current-password"
                maxLength={40}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Nueva contraseña</Form.Label>
              <Form.Control
                type="password"
                value={passwordNueva}
                onChange={(e) => setPasswordNueva(e.target.value)}
                minLength={8}
                maxLength={40}
                autoComplete="new-password"
              />
              <Form.Text>
                Debe tener entre 8 y 40 caracteres.
              </Form.Text>
              {validado && passwordNueva.length > 0 && passwordNueva.length < 8 && (
                <div className="fz-mi-cuenta__error">
                  La contraseña debe tener al menos 8 caracteres.
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Confirmar nueva contraseña</Form.Label>
              <Form.Control
                type="password"
                value={confirmarPassword}
                onChange={(e) => setConfirmarPassword(e.target.value)}
                minLength={8}
                maxLength={40}
                autoComplete="new-password"
              />
              {confirmarPassword && passwordNueva !== confirmarPassword && (
                <div className="fz-mi-cuenta__error">
                  Las contraseñas no coinciden.
                </div>
              )}
            </Form.Group>
          </section>

          <Button
            type="submit"
            variant="success"
            className="fz-mi-cuenta__boton"
            disabled={cargando}
          >
            {cargando ? (
              <>
                <Spinner size="sm" className="me-2" />
                Guardando cambios...
              </>
            ) : (
              'Guardar cambios'
            )}
          </Button>
        </Form>
      </div>
    </Container>
  );
};

export default MiCuenta;
