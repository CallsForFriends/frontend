import { useState } from 'react';

/**
 * TODO: Поправить после правок на signaling-server
 */
export const useOnlineUsers = () => {
  const [onlineUserIds] = useState<Set<number>>(new Set([337031, 337032, 336490]));

  // useEffect(() => {
  //   // В будущем здесь можно добавить слушатели WebSocket
  //   const handleUserOnline = (message: any) => {
  //     setOnlineUserIds(prev => new Set(prev).add(message.userId));
  //   };
  //   
  //   const handleUserOffline = (message: any) => {
  //     setOnlineUserIds(prev => {
  //       const newSet = new Set(prev);
  //       newSet.delete(message.userId);
  //       return newSet;
  //     });
  //   };
  //   
  //   signalingService.on('USER_ONLINE', handleUserOnline);
  //   signalingService.on('USER_OFFLINE', handleUserOffline);
  //   
  //   return () => {
  //     signalingService.off('USER_ONLINE', handleUserOnline);
  //     signalingService.off('USER_OFFLINE', handleUserOffline);
  //   };
  // }, []);

  const isUserOnline = (userId: number): boolean => {
    return onlineUserIds.has(userId);
  };

  return {
    onlineUserIds,
    isUserOnline,
  };
};

