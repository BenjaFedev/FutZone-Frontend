
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Alert, Button, Container, Form, Spinner } from 'react-bootstrap';
import api from '../../helpers/api';

const VerificarCodigo = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || '');
  const [codigo, setCodigo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [reenviando, setReenviando] = useState(false);

  const handleVerificar = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    setCargando(true);

    try {
      const respuesta = await api.post('/usuarios/verificar', {
        email,
        codigo
      });

      setMensaje(respuesta.data.mensaje || 'Cuenta verificada correctamente.');

      setTimeout(() => {
        navigate('/login', {
          state: { email }
        });
      }, 1500);
    } catch (err) {
      setError(err.mensaje || 'No se pudo verificar la cuenta.');
    } finally {
      setCargando(false);
    }
  };

  const handleReenviar = async () => {
    setError('');
    setMensaje('');
    setReenviando(true);

    try {
      const respuesta = await api.post('/usuarios/reenviar-codigo', {
        email
      });

      setMensaje(respuesta.data.mensaje || 'Se envió un nuevo código.');
    } catch (err) {
      setError(err.mensaje || 'No se pudo reenviar el código.');
    } finally {
      setReenviando(false);
    }
  };

  return (
    <Container className="py-5" style={{ maxWidth: '600px' }}>
      <h1 className="mb-4">Verificar código</h1>

      <p>
        Ingresá el código de 6 dígitos que recibiste en tu correo
        electrónico.
      </p>

      {mensaje && <Alert variant="success">{mensaje}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleVerificar}>
        <Form.Group className="mb-3">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-4">
          <Form.Label>Código de verificación</Form.Label>
          <Form.Control
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
            placeholder="123456"
            required
          />
        </Form.Group>

        <Button
          type="submit"
          className="w-100 mb-3"
          disabled={cargando || codigo.length !== 6}
        >
          {cargando ? (
            <>
              <Spinner size="sm" className="me-2" />
              Verificando...
            </>
          ) : (
            'Verificar cuenta'
          )}
        </Button>

        <Button
          type="button"
          variant="outline-secondary"
          className="w-100"
          onClick={handleReenviar}
          disabled={reenviando || !email}
        >
          {reenviando ? 'Reenviando...' : 'Reenviar código'}
        </Button>
      </Form>
    </Container>
  );
};

export default VerificarCodigo;
