import { FaCheckCircle, FaRegCircle } from 'react-icons/fa';
import { requisitosPassword } from '../../helpers/password';
import './RequisitosPassword.css';

const RequisitosPassword = ({ password, confirmacion }) => {
  const requisitos = requisitosPassword(password, confirmacion);
  const cumplidos = requisitos.filter((requisito) => requisito.cumple).length;

  return (
    <div className="requisitos-password" aria-live="polite">
      <p className="requisitos-password__titulo">
        Tu contraseña necesita
        <span>{cumplidos}/{requisitos.length}</span>
      </p>
      <ul>
        {requisitos.map((requisito) => (
          <li
            key={requisito.texto}
            className={requisito.cumple ? 'requisitos-password__item--ok' : ''}
          >
            {requisito.cumple ? <FaCheckCircle aria-hidden="true" /> : <FaRegCircle aria-hidden="true" />}
            <span>{requisito.texto}</span>
            <span className="requisitos-password__lector">
              {requisito.cumple ? '(cumplido)' : '(pendiente)'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default RequisitosPassword;
