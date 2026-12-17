import { Card, Badge } from 'react-bootstrap';
import { Link } from 'react-router';
import { formatearPrecio } from '../../helpers/formatos';

const CardCancha = ({ cancha }) => {
  return (
    <Card className="h-100 shadow-sm">
      <Card.Img
        variant="top"
        src={cancha.imagen}
        alt={cancha.nombre}
        className="object-fit-cover"
        style={{ height: '200px' }}
      />
      <Card.Body className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <Card.Title className="mb-0">{cancha.nombre}</Card.Title>
          <Badge bg="success">{cancha.tipo}</Badge>
        </div>
        <Card.Text className="text-muted small mb-2">
          {cancha.superficie === 'sintetico' ? 'Césped sintético' : 'Césped natural'} · {cancha.techada ? 'Techada' : 'Al aire libre'}
        </Card.Text>
        <Card.Text className="small mb-3">
          Horario: {cancha.apertura} a {cancha.cierre} hs
        </Card.Text>
        <div className="mt-auto d-flex justify-content-between align-items-center">
          <span className="fw-bold">{formatearPrecio(cancha.precioHora)} / hora</span>
          <Link to={`/canchas/${cancha._id}`} className="btn btn-success btn-sm">
            Ver turnos
          </Link>
        </div>
      </Card.Body>
    </Card>
  );
};

export default CardCancha;