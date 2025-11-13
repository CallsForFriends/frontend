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
    // Защита от многократных вызовов
    if (!token) {
      console.log('⏭️ Пропускаем восстановление: нет токена');
      return;
    }

    // Если уже подключены и есть пользователь - всё ОК
    if (currentUser && signalingService.isConnected()) {
      console.log('⏭️ Пропускаем восстановление: уже подключены');
      hasRestored.current = true;
      return;
    }

    // Если уже восстанавливаем или восстановили - не запускаем повторно
    if (isRestoring.current || hasRestored.current) {
      console.log('⏭️ Пропускаем восстановление: уже в процессе или завершено');
      return;
    }

    // Если идет процесс подключения к WebSocket - ждем его завершения
    if (signalingService.getIsConnecting()) {
      console.log('⏭️ Пропускаем восстановление: WebSocket подключается');
      return;
    }

    isRestoring.current = true;

    const restoreSession = async () => {
      try {
        console.log('🔄 Восстанавливаем сессию...');

        // 1. Загружаем информацию о пользователе (если её нет)
        if (!currentUser) {
          console.log('📥 Загружаем информацию о текущем пользователе...');
          const { user } = await usersApi.getCurrentUser();
          const mappedUser = mapCurrentUserDtoToExtendedUserInfo(user);
          updateUser(mappedUser);
          console.log('✅ Информация о пользователе загружена:', mappedUser);
        }

        // 2. Подключаемся к signaling серверу (если не подключены)
        // SignalingService.connect() теперь сам защищен от повторных вызовов
        if (!signalingService.isConnected()) {
          console.log('🔌 Подключаемся к signaling серверу...');
          await signalingService.connect(token);
          console.log('✅ Подключение к signaling серверу восстановлено');
        }

        hasRestored.current = true;
        console.log('✅ Сессия успешно восстановлена');
      } catch (error: any) {
        console.error('❌ Ошибка восстановления сессии:', error);
        
        // Если получили 401 или 403 - токен невалидный, разлогиниваем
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

