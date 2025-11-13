import {useEffect, useRef} from 'react';
import {useAuthStore} from '@/store/authStore';
import {usersApi} from '@/api/users';
import {signalingService} from '@/services/SignalingService';
import {mapCurrentUserDtoToExtendedUserInfo} from '@/utils/mappers';

/**
 * Хук для восстановления сессии при обновлении страницы
 * Автоматически:
 * - Загружает информацию о текущем пользователе
 * - Подключается к signaling серверу
 */
export const useAuthRestore = () => {
  const { token, currentUser, updateUser, clearAuth } = useAuthStore();
  const isRestoring = useRef(false);
  const hasRestored = useRef(false);

  useEffect(() => {
    if (!token) {
      return;
    }

    if (currentUser && signalingService.isConnected()) {
      return;
    }

    if (isRestoring.current || hasRestored.current) {
      return;
    }

    isRestoring.current = true;

    const restoreSession = async () => {
      try {
        console.log('🔄 Восстанавливаем сессию...');

        if (!currentUser) {
          console.log('📥 Загружаем информацию о текущем пользователе...');
          const { user } = await usersApi.getCurrentUser();
          const mappedUser = mapCurrentUserDtoToExtendedUserInfo(user);
          updateUser(mappedUser);
          console.log('✅ Информация о пользователе загружена:', mappedUser);
        }

        if (!signalingService.isConnected()) {
          console.log('🔌 Подключаемся к signaling серверу...');
          await signalingService.connect(token);
          console.log('✅ Подключение к signaling серверу восстановлено');
        }

        hasRestored.current = true;
        console.log('✅ Сессия успешно восстановлена');
      } catch (error: any) {
        console.error('❌ Ошибка восстановления сессии:', error);
        
        if (error.response?.status === 401 || error.response?.status === 403) {
          console.log('🚪 Токен невалиден, выполняем выход...');
          clearAuth();
          signalingService.disconnect();
        }
      } finally {
        isRestoring.current = false;
      }
    };

    restoreSession();
  }, [token, currentUser, updateUser, clearAuth]);

  return {
    isRestored: hasRestored.current,
    currentUser,
  };
};

