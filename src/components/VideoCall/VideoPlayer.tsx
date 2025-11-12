import { useEffect, useRef } from 'react';
import './VideoPlayer.css';

interface VideoPlayerProps {
  stream: MediaStream | null;
  isLocal?: boolean;
  userName?: string;
  muted?: boolean;
}

export const VideoPlayer = ({ stream, isLocal = false, userName, muted = false }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className={`video-player ${isLocal ? 'local' : 'remote'}`}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        className="video-element"
      />
      {userName && (
        <div className="video-label">
          {userName}
        </div>
      )}
      {!stream && (
        <div className="no-video">
          <div className="no-video-icon">📹</div>
          <div className="no-video-text">
            {isLocal ? 'Ваше видео' : 'Ожидание видео...'}
          </div>
        </div>
      )}
    </div>
  );
};

