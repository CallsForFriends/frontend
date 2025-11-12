// WebSocket Signaling Types based on the whiteboard diagrams

export type SignalingMessageType =
  | 'AUTH'
  | 'AUTH_SUCCESS'
  | 'AUTH_FAILED'
  | 'CALL_INIT'
  | 'INCOMING_CALL'
  | 'CALL_ACCEPT'
  | 'CALL_REJECT'
  | 'CALL_END'
  | 'WEBRTC_OFFER'
  | 'WEBRTC_ANSWER'
  | 'WEBRTC_CANDIDATE'
  | 'PING'
  | 'PONG'
  | 'ERROR';

export interface SignalingMessage {
  type: SignalingMessageType;
  from?: number;
  to?: number;
  payload?: any;
}

export interface AuthMessage extends SignalingMessage {
  type: 'AUTH';
  payload: {
    token: string;
  };
}

export interface IncomingCallMessage extends SignalingMessage {
  type: 'INCOMING_CALL';
  from: number;
}

export interface WebRTCOfferMessage extends SignalingMessage {
  type: 'WEBRTC_OFFER';
  from: number;
  to: number;
  payload: {
    sdp: string;
  };
}

export interface WebRTCAnswerMessage extends SignalingMessage {
  type: 'WEBRTC_ANSWER';
  from: number;
  to: number;
  payload: {
    sdp: string;
  };
}

export interface WebRTCCandidateMessage extends SignalingMessage {
  type: 'WEBRTC_CANDIDATE';
  from: number;
  to: number;
  payload: {
    candidate: string;
    sdpMid: string | null;
    sdpMLineIndex: number | null;
    usernameFragment: string | null;
  };
}

export interface CallRejectMessage extends SignalingMessage {
  type: 'CALL_REJECT';
  from: number;
  to: number;
  payload?: {
    reason: string;
  };
}

