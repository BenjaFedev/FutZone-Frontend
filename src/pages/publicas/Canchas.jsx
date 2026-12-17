import { useEffect, useState } from 'react';
import { Row, Col, Spinner, Alert, ButtonGroup, Button } from 'react-bootstrap';
import api from '../../helpers/api';
import CardCancha from '../../components/canchas/CardCancha';

const tipos = ['Todas', 'F5', 'F7', 'F11'];

const Canchas = () => {
  const [canchas, setCanchas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [tipoElegido, setTipoElegido] = useState('Todas');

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

  const canchasFiltradas = tipoElegido === 'Todas'
    ? canchas
    : canchas.filter((cancha) => cancha.tipo === tipoElegido);

  return (
    <section className="container py-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <h1 className="mb-0">Nuestras canchas</h1>
        <ButtonGroup>
          {tipos.map((tipo) => (
            <Button
              key={tipo}
              variant={tipoElegido === tipo ? 'success' : 'outline-success'}
              onClick={() => setTipoElegido(tipo)}
            >
              {tipo}
            </Button>
          ))}
        </ButtonGroup>
      </div>

      {cargando && (
        <div className="text-center py-5">
          <Spinner animation="border" variant="success" />
        </div>
      )}

      {error && <Alert variant="danger">{error}</Alert>}

      {!cargando && !error && canchasFiltradas.length === 0 && (
        <Alert variant="info">No hay canchas disponibles para este tipo.</Alert>
      )}

      <Row className="g-4">
        {canchasFiltradas.map((cancha) => (
          <Col key={cancha._id} xs={12} md={6} lg={4}>
            <CardCancha cancha={cancha} />
          </Col>
        ))}
      </Row>
    </section>
  );
};

export default Canchas;