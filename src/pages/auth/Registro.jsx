
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert, Button, Container, Form, Spinner } from 'react-bootstrap';
import api from '../../helpers/api';
import { MENSAJE_PASSWORD, passwordValida } from '../../helpers/password';
import RequisitosPassword from '../../components/auth/RequisitosPassword';
import './Registro.css';

const Registro = () => {
  const navigate = useNavigate();

  const [formulario, setFormulario] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    password: '',
    confirmarPassword: ''
  });

  const [error, setError] = useState('');
  const [errores, setErrores] = useState([]);
  const [cargando, setCargando] = useState(false);

  const handleChange = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrores([]);

    if (formulario.password !== formulario.confirmarPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    if (!passwordValida(formulario.password, formulario.confirmarPassword)) {
      setError(MENSAJE_PASSWORD);
      return;
    }

    const { confirmarPassword, ...datos } = formulario;

    setCargando(true);

    try {
      await api.post('/usuarios/registro', datos);

      navigate('/verificar', {
        state: { email: formulario.email }
      });
    } catch (err) {
      setError(err.mensaje || 'No se pudo completar el registro.');
      setErrores(err.errores || []);
    } finally {
      setCargando(false);
    }
  };

  return (
    <Container className="fz-registro py-5">
      <h1 className="mb-4">Crear cuenta</h1>

      {error && <Alert variant="danger">{error}</Alert>}

      {errores.length > 0 && (
        <Alert variant="danger">
          <ul className="mb-0">
            {errores.map((item, index) => (
              <li key={index}>
                {typeof item === 'string'
                  ? item
                  : item.mensaje || item.message || JSON.stringify(item)}
              </li>
            ))}
          </ul>
        </Alert>
      )}

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Nombre</Form.Label>
          <Form.Control
            type="text"
            name="nombre"
            value={formulario.nombre}
            onChange={handleChange}
            minLength={2}
            maxLength={50}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Apellido</Form.Label>
          <Form.Control
            type="text"
            name="apellido"
            value={formulario.apellido}
            onChange={handleChange}
            minLength={2}
            maxLength={50}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            name="email"
            value={formulario.email}
            onChange={handleChange}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Teléfono</Form.Label>
          <Form.Control
            type="tel"
            name="telefono"
            value={formulario.telefono}
            onChange={handleChange}
            placeholder="3811234567890"
            pattern="[0-9]{13}"
            maxLength={13}
            required
          />
          <Form.Text className="text-muted">
            Ingresá 13 dígitos, sin espacios ni guiones.
          </Form.Text>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Contraseña</Form.Label>
          <Form.Control
            type="password"
            name="password"
            value={formulario.password}
            onChange={handleChange}
            minLength={8}
            maxLength={40}
            required
          />
        </Form.Group>

        <Form.Group className="mb-4">
          <Form.Label>Confirmar contraseña</Form.Label>
          <Form.Control
            type="password"
            name="confirmarPassword"
            value={formulario.confirmarPassword}
            onChange={handleChange}
            minLength={8}
            maxLength={40}
            required
          />
        </Form.Group>

        <RequisitosPassword
          password={formulario.password}
          confirmacion={formulario.confirmarPassword}
        />

        <Button
          type="submit"
          variant="primary"
          className="w-100"
          disabled={cargando || !passwordValida(formulario.password, formulario.confirmarPassword)}
        >
          {cargando ? (
            <>
              <Spinner size="sm" className="me-2" />
              Registrando...
            </>
          ) : (
            'Crear cuenta'
          )}
        </Button>
      </Form>
    </Container>
  );
};

export default Registro;
