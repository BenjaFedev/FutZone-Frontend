import { NavLink, Outlet } from 'react-router';
import { FaChartPie, FaUsers, FaFutbol, FaCalendarCheck, FaBoxOpen, FaReceipt } from 'react-icons/fa';
import './AdminLayout.css';

const secciones = [
  { ruta: '/admin', texto: 'Panel', icono: <FaChartPie />, exacta: true },
  { ruta: '/admin/usuarios', texto: 'Usuarios', icono: <FaUsers /> },
  { ruta: '/admin/canchas', texto: 'Canchas', icono: <FaFutbol /> },
  { ruta: '/admin/reservas', texto: 'Reservas', icono: <FaCalendarCheck /> },
  { ruta: '/admin/productos', texto: 'Productos', icono: <FaBoxOpen /> },
  { ruta: '/admin/ventas', texto: 'Ventas', icono: <FaReceipt /> }
];

const AdminLayout = () => {
  return (
    <div className="admin">
      <aside className="admin__lateral">
        <p className="admin__lateral-titulo">Panel admin</p>
        <nav className="admin__nav">
          {secciones.map((seccion) => (
            <NavLink
              key={seccion.ruta}
              to={seccion.ruta}
              end={seccion.exacta}
              className="admin__enlace"
            >
              {seccion.icono}
              <span>{seccion.texto}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <section className="admin__contenido">
        <Outlet />
      </section>
    </div>
  );
};

export default AdminLayout;