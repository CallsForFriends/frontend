import apiClient from './client';
import type {
  FindCurrentUserResponse,
  FindUserByIdResponse,
  FindUsersByFilterResponse,
  GetFavouriteUsersResponse,
  AddFavouriteUserRequest,
  RemoveFavouriteUserRequest,
} from '@/types/api';

export const usersApi = {
  getCurrentUser: async (): Promise<FindCurrentUserResponse> => {
    const response = await apiClient.get<FindCurrentUserResponse>('/users/me');
    return response.data;
  },

  getUserById: async (id: number): Promise<FindUserByIdResponse> => {
    const response = await apiClient.get<FindUserByIdResponse>(`/users/${id}`);
    return response.data;
  },

  searchUsers: async (
    filter: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<FindUsersByFilterResponse> => {
    const response = await apiClient.get<FindUsersByFilterResponse>('/users', {
      params: { filter, limit, offset },
    });
    return response.data;
  },

  getFavourites: async (): Promise<GetFavouriteUsersResponse> => {
    const response = await apiClient.get<GetFavouriteUsersResponse>('/favourites');
    return response.data;
  },

  addFavourite: async (userId: number): Promise<void> => {
    await apiClient.put('/favourites', { userId } as AddFavouriteUserRequest);
  },

  removeFavourite: async (userId: number): Promise<void> => {
    await apiClient.delete('/favourites', {
      data: { userId } as RemoveFavouriteUserRequest,
    });
  },
};
