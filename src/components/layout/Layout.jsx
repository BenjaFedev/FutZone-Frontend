import { Outlet } from 'react-router';
import Menu from './Menu';
import Footer from './Footer';
import SubirAlInicio from './SubirAlInicio';
import './Layout.css';

const Layout = () => {
  return (
    <div className="layout">
      <SubirAlInicio />
      <Menu />
      <main className="layout__contenido">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;