import { Outlet } from 'react-router';
import Menu from './Menu';
import Footer from './Footer';
import './Layout.css';

const Layout = () => {
  return (
    <div className="layout">
      <Menu />
      <main className="layout__contenido">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;