export interface LoginRequest {
  login: string;
  password: string;
}

export interface LoginResponse {
  authToken: string;
}

export interface UserInfo {
  userId: number;
  fullName: string;
  photoUrl: string | null;
}

export interface ExtendedUserInfo extends UserInfo {
  group?: string;
  isOnline?: boolean;
}

export interface CurrentUserDto {
  id: number;
  name: string;
  group: string;
  photoUrl: string | null;
}

export interface FindCurrentUserResponse {
  user: CurrentUserDto;
}

export interface FindUserByIdResponse {
  user: UserInfo;
}

export interface FindUsersByFilterResponse {
  content: UserInfo[];
  limit: number;
  offset: number;
  total: number;
}

export interface GetFavouriteUsersResponse {
  users: UserInfo[];
}

export interface AddFavouriteUserRequest {
  userId: number;
}

export interface RemoveFavouriteUserRequest {
  userId: number;
}

export interface ErrorResponse {
  message: string;
  timestamp?: string;
}

