import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router';
import { Alert, Button, Container, Form, Spinner } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { iniciarSesion } = useAuth();

  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const respuesta = await iniciarSesion(email, password);
      const destino = location.state?.from?.pathname;

      if (respuesta.usuario.rol === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(destino || '/', { replace: true });
      }
    } catch (err) {
      if (err.response?.data?.codigo === 'NO_VERIFICADO') {
        setError('Tu cuenta todavía no está verificada. Revisá tu correo.');
      } else if (err.response?.data?.codigo === 'SUSPENDIDO') {
        setError('Tu cuenta está suspendida. Contactá al administrador.');
      } else {
        setError(err.mensaje || 'No se pudo iniciar sesión.');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <Container className="fz-login py-5">
      <h1 className="mb-4">Iniciar sesión</h1>

      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Contraseña</Form.Label>
          <Form.Control
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Form.Group>

        <div className="text-end mb-4">
          <Link to="/recuperar-password" className="text-success">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <Button type="submit" className="w-100" disabled={cargando}>
          {cargando ? (
            <>
              <Spinner size="sm" className="me-2" />
              Iniciando sesión...
            </>
          ) : (
            'Iniciar sesión'
          )}
        </Button>
      </Form>

      <p className="mt-3 text-center">
        ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
      </p>
    </Container>
  );
};

export default Login;