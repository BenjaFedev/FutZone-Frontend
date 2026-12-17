
import { Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';

const Menu = () => {
  const { usuario, autenticado, esAdmin, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  const handleCerrarSesion = async () => {
    try {
      await cerrarSesion();
      navigate('/');
    } catch {
      navigate('/');
    }
  };

  return (
    <Navbar bg="dark" data-bs-theme="dark" expand="lg" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to="/">FutZone</Navbar.Brand>
        <Navbar.Toggle aria-controls="menu-principal" />
        <Navbar.Collapse id="menu-principal">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/" end>Inicio</Nav.Link>
            <Nav.Link as={NavLink} to="/canchas">Canchas</Nav.Link>
            <Nav.Link as={NavLink} to="/tienda">Tienda</Nav.Link>
            <Nav.Link as={NavLink} to="/galeria">Galería</Nav.Link>
            <Nav.Link as={NavLink} to="/quienes-somos">Quiénes somos</Nav.Link>
            <Nav.Link as={NavLink} to="/contacto">Contacto</Nav.Link>
          </Nav>

          <Nav>
            {!autenticado && (
              <>
                <Nav.Link as={NavLink} to="/login">Iniciar sesión</Nav.Link>
                <Nav.Link as={NavLink} to="/registro">Registrarse</Nav.Link>
              </>
            )}

            {autenticado && !esAdmin && (
              <>
                <Nav.Link as={NavLink} to="/mis-reservas">Mis Reservas</Nav.Link>
                <Nav.Link as={NavLink} to="/mis-compras">Mis Compras</Nav.Link>
              </>
            )}

            {autenticado && esAdmin && (
              <Nav.Link as={NavLink} to="/admin">Panel Admin</Nav.Link>
            )}

            {autenticado && (
              <>
                <Navbar.Text className="mx-2">
                  {usuario.nombre}
                </Navbar.Text>
                <Nav.Link onClick={handleCerrarSesion}>
                  Cerrar sesión
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Menu;
