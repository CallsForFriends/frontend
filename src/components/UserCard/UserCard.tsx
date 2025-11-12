import type { UserInfo } from '@/types/api';
import './UserCard.css';

interface UserCardProps {
  user: UserInfo;
  isOnline?: boolean;
  isFavourite?: boolean;
  onCall?: (userId: number) => void;
  onToggleFavourite?: (userId: number) => void;
  showCallButton?: boolean;
}

export const UserCard = ({
  user,
  isOnline = false,
  isFavourite = false,
  onCall,
  onToggleFavourite,
  showCallButton = true,
}: UserCardProps) => {
  return (
    <div className="user-card">
      <div className="user-avatar">
        {user.photoUrl ? (
          <img src={user.photoUrl} alt={user.fullName} />
        ) : (
          <div className="avatar-placeholder">
            {user.fullName.charAt(0)}
          </div>
        )}
        {isOnline && <div className="online-indicator" />}
      </div>

      <div className="user-info">
        <div className="user-name">{user.fullName}</div>
        <div className="user-id">ID: {user.userId}</div>
      </div>

      <div className="user-actions">
        {showCallButton && isOnline && onCall && (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => onCall(user.userId)}
            title="Позвонить"
          >
            📞
          </button>
        )}
        {onToggleFavourite && (
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onToggleFavourite(user.userId)}
            title={isFavourite ? 'Удалить из избранного' : 'Добавить в избранное'}
          >
            {isFavourite ? '⭐' : '☆'}
          </button>
        )}
      </div>
    </div>
  );
};

