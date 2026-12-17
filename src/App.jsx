
import { Route, Routes } from 'react-router';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';

import Inicio from './pages/publicas/Inicio';
import Canchas from './pages/publicas/Canchas';
import DetalleCancha from './pages/publicas/DetalleCancha';
import QuienesSomos from './pages/publicas/QuienesSomos';
import Contacto from './pages/publicas/Contacto';
import Galeria from './pages/publicas/Galeria';
import NotFound from './pages/publicas/NotFound';

import Login from './pages/auth/Login';
import Registro from './pages/auth/Registro';
import VerificarCodigo from './pages/auth/VerificarCodigo';

import MisReservas from './pages/cliente/MisReservas';
import MisCompras from './pages/cliente/MisCompras';

import Tienda from './pages/tienda/Tienda';
import DetalleProducto from './pages/tienda/DetalleProducto';
import Carrito from './pages/tienda/Carrito';

import PagoExitoso from './pages/pagos/PagoExitoso';
import PagoPendiente from './pages/pagos/PagoPendiente';
import PagoFallido from './pages/pagos/PagoFallido';

import AdminResumen from './pages/admin/AdminResumen';
import AdminCanchas from './pages/admin/AdminCanchas';
import AdminReservas from './pages/admin/AdminReservas';
import AdminUsuarios from './pages/admin/AdminUsuarios';
import AdminProductos from './pages/admin/AdminProductos';
import AdminVentas from './pages/admin/AdminVentas';

const App = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/canchas" element={<Canchas />} />
        <Route path="/canchas/:id" element={<DetalleCancha />} />
        <Route path="/quienes-somos" element={<QuienesSomos />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/galeria" element={<Galeria />} />

        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/verificar" element={<VerificarCodigo />} />

        <Route
          path="/mis-reservas"
          element={
            <ProtectedRoute>
              <MisReservas />
            </ProtectedRoute>
          }
        />

        <Route
          path="/mis-compras"
          element={
            <ProtectedRoute>
              <MisCompras />
            </ProtectedRoute>
          }
        />

        <Route path="/tienda" element={<Tienda />} />
        <Route path="/tienda/:id" element={<DetalleProducto />} />
        <Route path="/carrito" element={<Carrito />} />

        <Route path="/pago-exitoso" element={<PagoExitoso />} />
        <Route path="/pago-pendiente" element={<PagoPendiente />} />
        <Route path="/pago-fallido" element={<PagoFallido />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute admin>
              <AdminResumen />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/canchas"
          element={
            <ProtectedRoute admin>
              <AdminCanchas />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/reservas"
          element={
            <ProtectedRoute admin>
              <AdminReservas />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/usuarios"
          element={
            <ProtectedRoute admin>
              <AdminUsuarios />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/productos"
          element={
            <ProtectedRoute admin>
              <AdminProductos />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/ventas"
          element={
            <ProtectedRoute admin>
              <AdminVentas />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default App;
