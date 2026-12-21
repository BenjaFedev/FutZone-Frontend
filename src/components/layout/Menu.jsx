
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { FaShoppingCart, FaRegUser, FaBars, FaTimes, FaChevronDown } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import './Menu.css';

const enlaces = [
  { ruta: '/', texto: 'Inicio' },
  { ruta: '/canchas', texto: 'Canchas' },
  { ruta: '/tienda', texto: 'Tienda' },
  { ruta: '/quienes-somos', texto: 'Quiénes somos' },
  { ruta: '/galeria', texto: 'Galería' },
  { ruta: '/contacto', texto: 'Contacto' }
];

const Menu = () => {
  const { usuario, autenticado, esAdmin, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [cuentaAbierta, setCuentaAbierta] = useState(false);
  const cuentaRef = useRef(null);

  useEffect(() => {
    const cerrarAlClickearAfuera = (e) => {
      if (cuentaRef.current && !cuentaRef.current.contains(e.target)) {
        setCuentaAbierta(false);
      }
    };

    document.addEventListener('click', cerrarAlClickearAfuera);
    return () => document.removeEventListener('click', cerrarAlClickearAfuera);
  }, []);

  const cerrarTodo = () => {
    setMenuAbierto(false);
    setCuentaAbierta(false);
  };

  const handleCerrarSesion = async () => {
    cerrarTodo();

    try {
      await cerrarSesion();
    } finally {
      navigate('/');
    }
  };

  return (
    <header className="menu">
      <nav className="menu__contenido">
        <Link to="/" className="menu__logo" onClick={cerrarTodo}>
          <img
            src="/futzone-logo.png"
            alt="FutZone - Inicio"
            className="menu__logo-imagen"
          />
        </Link>

        <ul className={`menu__enlaces ${menuAbierto ? 'menu__enlaces--abierto' : ''}`}>
          {enlaces.map((enlace) => (
            <li key={enlace.ruta}>
              <NavLink
                to={enlace.ruta}
                end={enlace.ruta === '/'}
                className="menu__enlace"
                onClick={cerrarTodo}
              >
                {enlace.texto}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="menu__acciones">
          <Link to="/carrito" className="menu__icono" aria-label="Carrito" onClick={cerrarTodo}>
            <FaShoppingCart />
          </Link>

          {!autenticado ? (
            <Link to="/login" className="menu__ingresar" onClick={cerrarTodo}>
              <FaRegUser />
              <span>Iniciar sesión</span>
            </Link>
          ) : (
            <div className="menu__cuenta" ref={cuentaRef}>
              <button
                type="button"
                className="menu__ingresar"
                aria-expanded={cuentaAbierta}
                onClick={() => setCuentaAbierta((abierta) => !abierta)}
              >
                <FaRegUser />
                <span>{usuario.nombre}</span>
                <FaChevronDown className="menu__flecha" />
              </button>

              {cuentaAbierta && (
                <div className="menu__desplegable">
                  {esAdmin ? (
                    <Link to="/admin" onClick={cerrarTodo}>Panel admin</Link>
                  ) : (
                    <>
                      <Link to="/mi-cuenta" onClick={cerrarTodo}>Mi cuenta</Link>
                      <Link to="/mis-reservas" onClick={cerrarTodo}>Mis reservas</Link>
                      <Link to="/mis-compras" onClick={cerrarTodo}>Mis compras</Link>
                    </>
                  )}
                  <button type="button" className="menu__salir" onClick={handleCerrarSesion}>
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            className="menu__hamburguesa"
            aria-label="Abrir menú"
            aria-expanded={menuAbierto}
            onClick={() => setMenuAbierto((abierto) => !abierto)}
          >
            {menuAbierto ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Menu;
