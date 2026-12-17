import { Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink } from 'react-router';

const Menu = () => {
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
            <Nav.Link as={NavLink} to="/login">Iniciar sesión</Nav.Link>
            <Nav.Link as={NavLink} to="/registro">Registrarse</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Menu;