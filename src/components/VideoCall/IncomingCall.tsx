import './IncomingCall.css';

interface IncomingCallProps {
  callerName?: string;
  callerId: number;
  onAccept: () => void;
  onReject: () => void;
}

export const IncomingCall = ({ callerName, callerId, onAccept, onReject }: IncomingCallProps) => {
  return (
    <div className="incoming-call-overlay">
      <div className="incoming-call-modal">
        <div className="incoming-call-icon">📞</div>
        <h2 className="incoming-call-title">Входящий звонок</h2>
        <p className="incoming-call-text">
          {callerName || `Пользователь ${callerId}`} звонит вам
        </p>
        <div className="incoming-call-actions">
          <button className="btn btn-success btn-large" onClick={onAccept}>
            📹 Ответить
          </button>
          <button className="btn btn-danger btn-large" onClick={onReject}>
            ❌ Отклонить
          </button>
        </div>
      </div>
    </div>
  );
};

