import { useEffect, useState } from 'react';
import { Row, Col, Spinner, Alert } from 'react-bootstrap';
import api from '../../helpers/api';
import CardCancha from '../../components/canchas/CardCancha';

const Canchas = () => {
  const [canchas, setCanchas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const obtenerCanchas = async () => {
      try {
        const { data } = await api.get('/canchas');
        setCanchas(data);
      } catch (error) {
        setError(error.mensaje);
      } finally {
        setCargando(false);
      }
    };

    obtenerCanchas();
  }, []);

  return (
    <section className="container py-5">
      <h1 className="mb-4">Nuestras canchas</h1>

      {cargando && (
        <div className="text-center py-5">
          <Spinner animation="border" variant="success" />
        </div>
      )}

      {error && <Alert variant="danger">{error}</Alert>}

      {!cargando && !error && canchas.length === 0 && (
        <Alert variant="info">Por ahora no hay canchas disponibles.</Alert>
      )}

      <Row className="g-4">
        {canchas.map((cancha) => (
          <Col key={cancha._id} xs={12} md={6} lg={4}>
            <CardCancha cancha={cancha} />
          </Col>
        ))}
      </Row>
    </section>
  );
};

export default Canchas;