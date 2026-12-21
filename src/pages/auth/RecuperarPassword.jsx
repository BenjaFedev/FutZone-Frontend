import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Form, Button, Alert, Spinner } from 'react-bootstrap';
import api from '../../helpers/api';
import { MENSAJE_PASSWORD, passwordValida } from '../../helpers/password';
import RequisitosPassword from '../../components/auth/RequisitosPassword';
import './RecuperarPassword.css';

const RecuperarPassword = () => {
  const [searchParams] = useSearchParams();

  const token = searchParams.get('token') || '';
  const emailInicial = searchParams.get('email') || '';

  const [email, setEmail] = useState(emailInicial);
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [validado, setValidado] = useState(false);

  const esRestablecimiento = Boolean(token);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');
    setValidado(true);

    if (!e.currentTarget.checkValidity()) {
      return;
    }

    const emailLimpio = email.trim().toLowerCase();

    if (!emailLimpio) {
      setError('Ingresá tu correo electrónico.');
      return;
    }

    if (esRestablecimiento) {
      if (!token || !emailLimpio) {
        setError('El enlace de recuperación es inválido o está incompleto.');
        return;
      }

      if (password !== confirmarPassword) {
        setError('Las contraseñas no coinciden.');
        return;
      }

      if (!passwordValida(password, confirmarPassword)) {
        setError(MENSAJE_PASSWORD);
        return;
      }
    }

    try {
      setCargando(true);

      if (esRestablecimiento) {
        await api.post('/usuarios/restablecer-password', {
          token,
          email: emailLimpio,
          password
        });

        setMensaje(
          'Tu contraseña fue restablecida correctamente. Ya podés iniciar sesión.'
        );

        setPassword('');
        setConfirmarPassword('');
      } else {
        await api.post('/usuarios/recuperar-password', {
          email: emailLimpio
        });

        setMensaje(
          'Si existe una cuenta asociada a ese correo, recibirás instrucciones para recuperar tu contraseña.'
        );

        setEmail('');
      }
    } catch (err) {
      setError(
        err.response?.data?.mensaje ||
        err.mensaje ||
        'Ocurrió un error. Intentá nuevamente más tarde.'
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fz-recuperar-page">
      <div className="fz-recuperar-card">
        <div className="fz-recuperar-card__encabezado">
          <span className="fz-recuperar-card__etiqueta">FUTZONE</span>

          <h1>
            {esRestablecimiento
              ? 'Restablecer contraseña'
              : 'Recuperar contraseña'}
          </h1>

          <p>
            {esRestablecimiento
              ? 'Elegí una nueva contraseña para volver a acceder a tu cuenta.'
              : 'Ingresá tu correo electrónico y te enviaremos instrucciones para recuperar tu cuenta.'}
          </p>
        </div>

        {mensaje && <Alert variant="success">{mensaje}</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}

        <Form noValidate validated={validado} onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Correo electrónico</Form.Label>

            <Form.Control
              type="email"
              placeholder="Ingresá tu correo"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={254}
              required
              disabled={esRestablecimiento && Boolean(emailInicial)}
            />

            <Form.Control.Feedback type="invalid">
              Ingresá un correo electrónico válido.
            </Form.Control.Feedback>
          </Form.Group>

          {esRestablecimiento && (
            <>
              <Form.Group className="mb-3">
                <Form.Label>Nueva contraseña</Form.Label>

                <Form.Control
                  type="password"
                  placeholder="Ingresá tu nueva contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  maxLength={40}
                  autoComplete="new-password"
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Confirmar contraseña</Form.Label>

                <Form.Control
                  type="password"
                  placeholder="Repetí tu nueva contraseña"
                  value={confirmarPassword}
                  onChange={(e) => setConfirmarPassword(e.target.value)}
                  minLength={8}
                  maxLength={40}
                  autoComplete="new-password"
                  required
                />

                {confirmarPassword && password !== confirmarPassword && (
                  <div className="fz-recuperar-error">
                    Las contraseñas no coinciden.
                  </div>
                )}
              </Form.Group>

              <RequisitosPassword
                password={password}
                confirmacion={confirmarPassword}
              />
            </>
          )}

          <Button
            variant="success"
            type="submit"
            className="fz-recuperar-card__boton"
            disabled={cargando}
          >
            {cargando ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Procesando...
              </>
            ) : esRestablecimiento ? (
              'Cambiar contraseña'
            ) : (
              'Enviar instrucciones'
            )}
          </Button>
        </Form>

        <div className="fz-recuperar-card__footer">
          <Link to="/login">Volver al inicio de sesión</Link>
        </div>
      </div>
    </div>
  );
};

export default RecuperarPassword;