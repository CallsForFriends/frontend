import {useEffect, useRef, useState} from 'react';
import axios from 'axios';


interface GetOnlineUsersResponse {
  users: number[];
  count: number;
}

export const useOnlineUsers = () => {
  const [onlineUserIds, setOnlineUserIds] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchOnlineUsers = async () => {
    try {
      const response = await axios.get<GetOnlineUsersResponse>(
        '/signaling-api/users/online'
      );
      setOnlineUserIds(new Set(response.data.users));
      setError(null);
      
      if (isLoading) {
        setIsLoading(false);
      }
    } catch (err: any) {
      console.error('Failed to fetch online users:', err);
      setError(err.message || 'Failed to fetch online users');
      
      if (isLoading) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchOnlineUsers();

    intervalRef.current = setInterval(() => {
      fetchOnlineUsers();
    }, 5000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  const isUserOnline = (userId: number): boolean => {
    return onlineUserIds.has(userId);
  };

  return {
    onlineUserIds,
    isUserOnline,
    isLoading,
    error,
  };
};

