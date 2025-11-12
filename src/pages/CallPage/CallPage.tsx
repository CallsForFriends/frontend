import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCall } from '@/hooks/useCall';
import { webrtcService } from '@/services/WebRTCService';
import { VideoPlayer } from '@/components/VideoCall/VideoPlayer';
import { CallControls } from '@/components/VideoCall/CallControls';
import { useAuthStore } from '@/store/authStore';
import './CallPage.css';

export const CallPage = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const {
    state,
    remoteUserId,
    remoteUserName,
    videoEnabled,
    audioEnabled,
    screenShareEnabled,
    endCall,
    toggleVideo,
    toggleAudio,
    toggleScreenShare,
  } = useCall();

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    if (state === 'idle') {
      navigate('/');
      return;
    }

    const stream = webrtcService.getLocalStream();
    setLocalStream(stream);

    webrtcService.onRemoteStream = (stream) => {
      console.log('📹 Remote stream received in CallPage');
      setRemoteStream(stream);
    };

    webrtcService.onConnectionStateChange = (connectionState) => {
      console.log('Connection state:', connectionState);
      if (connectionState === 'failed' || connectionState === 'closed') {
        handleEndCall();
      }
    };

    return () => {
      webrtcService.onRemoteStream = undefined;
      webrtcService.onConnectionStateChange = undefined;
    };
  }, [state, navigate]);

  const handleEndCall = () => {
    endCall();
    navigate('/');
  };

  const getCallStatusText = () => {
    switch (state) {
      case 'calling':
        return `📞 Звоним ${remoteUserName || `пользователю ${remoteUserId}`}...`;
      case 'connecting':
        return '🔄 Устанавливаем соединение...';
      case 'connected':
        return '✅ Звонок';
      default:
        return '';
    }
  };

  return (
    <div className="call-page">
      <div className="call-status-bar">
        <div className="call-status-text">{getCallStatusText()}</div>
      </div>

      <div className="video-grid">
        <div className="video-main">
          <VideoPlayer
            stream={remoteStream}
            userName={remoteUserName || `Пользователь ${remoteUserId}`}
          />
        </div>

        <div className="video-local">
          <VideoPlayer
            stream={localStream}
            isLocal
            userName={currentUser?.fullName}
            muted
          />
        </div>
      </div>

      <div className="call-controls-container">
        <CallControls
          videoEnabled={videoEnabled}
          audioEnabled={audioEnabled}
          screenShareEnabled={screenShareEnabled}
          onToggleVideo={toggleVideo}
          onToggleAudio={toggleAudio}
          onToggleScreenShare={toggleScreenShare}
          onEndCall={handleEndCall}
        />
      </div>
    </div>
  );
};

