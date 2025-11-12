import { create } from 'zustand';
import type { CallInfo, CallState, MediaSettings } from '@/types/call';

interface CallStoreState extends CallInfo, MediaSettings {
  setCallState: (state: CallState) => void;
  setRemoteUser: (userId: number, userName?: string) => void;
  setInitiator: (isInitiator: boolean) => void;
  setMediaSettings: (settings: Partial<MediaSettings>) => void;
  startCall: (remoteUserId: number, remoteUserName?: string, isInitiator?: boolean) => void;
  endCall: () => void;
}

export const useCallStore = create<CallStoreState>((set) => ({
  // Call info
  remoteUserId: null,
  remoteUserName: undefined,
  state: 'idle',
  isInitiator: false,
  startTime: undefined,

  // Media settings
  videoEnabled: true,
  audioEnabled: true,
  screenShareEnabled: false,

  setCallState: (state) => set({ state }),

  setRemoteUser: (userId, userName) => 
    set({ remoteUserId: userId, remoteUserName: userName }),

  setInitiator: (isInitiator) => set({ isInitiator }),

  setMediaSettings: (settings) => set(settings),

  startCall: (remoteUserId, remoteUserName, isInitiator = true) => 
    set({
      remoteUserId,
      remoteUserName,
      isInitiator,
      state: isInitiator ? 'calling' : 'incoming',
      startTime: new Date(),
    }),

  endCall: () => 
    set({
      remoteUserId: null,
      remoteUserName: undefined,
      state: 'idle',
      isInitiator: false,
      startTime: undefined,
      videoEnabled: true,
      audioEnabled: true,
      screenShareEnabled: false,
    }),
}));

