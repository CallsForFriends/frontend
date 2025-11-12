import type { CurrentUserDto, ExtendedUserInfo } from '@/types/api';

/**
 * Конвертирует ответ /me в формат ExtendedUserInfo
 */
export const mapCurrentUserDtoToExtendedUserInfo = (dto: CurrentUserDto): ExtendedUserInfo => {
  return {
    userId: dto.id,
    fullName: dto.name,
    photoUrl: dto.photoUrl,
    group: dto.group,
    isOnline: true, // Current user всегда онлайн
  };
};


