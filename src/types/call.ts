// Call related types

export type CallState = 
  | 'idle'
  | 'calling'
  | 'incoming'
  | 'connecting'
  | 'connected'
  | 'ended';

export interface CallInfo {
  remoteUserId: number | null;
  remoteUserName?: string;
  state: CallState;
  isInitiator: boolean;
  startTime?: Date;
}

export interface MediaSettings {
  videoEnabled: boolean;
  audioEnabled: boolean;
  screenShareEnabled: boolean;
}

