
import { useEffect, useRef, useState } from 'react';
import './Chatbot.css';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'https://futzone-backend-9cl9.onrender.com';

const Chatbot = () => {
  const [abierto, setAbierto] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [mensajes, setMensajes] = useState([
    {
      role: 'assistant',
      content: '¡Hola! Soy FutZoneBot ⚽ ¿En qué puedo ayudarte?'
    }
  ]);
  const [cargando, setCargando] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes, cargando]);

  const enviarMensaje = async (e) => {
    e.preventDefault();

    const texto = mensaje.trim();

    if (!texto || cargando) return;

    const nuevosMensajes = [...mensajes, { role: 'user', content: texto }];

    setMensajes(nuevosMensajes);
    setMensaje('');
    setCargando(true);

    try {
      const respuesta = await fetch(`${API_URL}/api/chatbot`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: nuevosMensajes.map(({ role, content }) => ({ role, content }))
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.respuesta ||
          datos.message ||
          datos.error ||
          `Error del servidor: ${respuesta.status}`
        );
      }

      setMensajes((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: datos.respuesta || 'No pude generar una respuesta.'
        }
      ]);
    } catch (error) {
      setMensajes((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: error.message || 'No pude conectarme con el servidor. Intentalo nuevamente.'
        }
      ]);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="chatbot-container">
      {abierto && (
        <div className="chatbot-window">
          <header className="chatbot-header">
            <div>
              <strong>FutZoneBot ⚽</strong>
              <span>Asistente virtual</span>
            </div>
            <button type="button" onClick={() => setAbierto(false)}>
              ×
            </button>
          </header>

          <div className="chatbot-messages">
            {mensajes.map((item, index) => (
              <div
                key={index}
                className={`chatbot-message ${item.role === 'user' ? 'user' : 'assistant'}`}
              >
                {item.content}
              </div>
            ))}

            {cargando && (
              <div className="chatbot-message assistant">
                Escribiendo...
              </div>
            )}

            <div ref={scrollRef} />
          </div>

          <form className="chatbot-form" onSubmit={enviarMensaje}>
            <input
              type="text"
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="Escribí tu consulta..."
              disabled={cargando}
            />
            <button type="submit" disabled={cargando || !mensaje.trim()}>
              Enviar
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="chatbot-toggle"
        onClick={() => setAbierto((prev) => !prev)}
        aria-label="Abrir asistente virtual"
      >
        {abierto ? '×' : '💬'}
      </button>
    </div>
  );
};

export default Chatbot;
