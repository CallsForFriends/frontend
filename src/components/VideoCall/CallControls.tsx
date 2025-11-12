import './CallControls.css';

interface CallControlsProps {
  videoEnabled: boolean;
  audioEnabled: boolean;
  screenShareEnabled: boolean;
  onToggleVideo: () => void;
  onToggleAudio: () => void;
  onToggleScreenShare: () => void;
  onEndCall: () => void;
}

export const CallControls = ({
  videoEnabled,
  audioEnabled,
  screenShareEnabled,
  onToggleVideo,
  onToggleAudio,
  onToggleScreenShare,
  onEndCall,
}: CallControlsProps) => {
  return (
    <div className="call-controls">
      <button
        className={`control-btn ${videoEnabled ? 'active' : 'inactive'}`}
        onClick={onToggleVideo}
        title={videoEnabled ? 'Выключить камеру' : 'Включить камеру'}
      >
        {videoEnabled ? '📹' : '🚫📹'}
      </button>

      <button
        className={`control-btn ${audioEnabled ? 'active' : 'inactive'}`}
        onClick={onToggleAudio}
        title={audioEnabled ? 'Выключить микрофон' : 'Включить микрофон'}
      >
        {audioEnabled ? '🎤' : '🔇'}
      </button>

      <button
        className={`control-btn ${screenShareEnabled ? 'active' : ''}`}
        onClick={onToggleScreenShare}
        title={screenShareEnabled ? 'Прекратить демонстрацию' : 'Демонстрация экрана'}
      >
        {screenShareEnabled ? '🖥️ ✓' : '🖥️'}
      </button>

      <button
        className="control-btn end-call"
        onClick={onEndCall}
        title="Завершить звонок"
      >
        📴
      </button>
    </div>
  );
};

