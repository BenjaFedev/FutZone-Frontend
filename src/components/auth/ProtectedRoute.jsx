
import { Navigate, useLocation } from 'react-router';
import { Spinner } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, admin = false }) => {
  const { usuario, cargando } = useAuth();
  const location = useLocation();

  if (cargando) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando sesión...</span>
        </Spinner>
      </div>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (admin && usuario.rol !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
