import {useCallback, useEffect} from 'react';
import {useCallStore} from '@/store/callStore';
import {useAuthStore} from '@/store/authStore';
import {signalingService} from '@/services/SignalingService';
import {webrtcService} from '@/services/WebRTCService';

export const useCall = () => {
  const callState = useCallStore();
  const { token } = useAuthStore();

  useEffect(() => {
    if (!token) return;

    const handleIncomingCall = (message: any) => {
      if (callState.state !== 'idle') {
        signalingService.send({
          type: 'CALL_REJECT',
          to: message.from,
          payload: { reason: 'BUSY' }
        });
        return;
      }

      callState.startCall(message.from, undefined, false);
    };

    const handleCallAccepted = async () => {
      callState.setCallState('connecting');
      
      if (callState.isInitiator) {
        await webrtcService.createOffer();
      }
    };

    const handleCallRejected = (message: any) => {
      const reason = message.payload?.reason || 'Unknown';
      alert(`Call rejected: ${reason}`);
      callState.endCall();
      webrtcService.cleanup();
    };

    const handleCallEnded = () => {
      callState.endCall();
      webrtcService.cleanup();
    };

    const handleWebRTCOffer = async (message: any) => {
      await webrtcService.handleOffer(message.payload.sdp, message.from);
    };

    const handleWebRTCAnswer = async (message: any) => {
      await webrtcService.handleAnswer(message.payload.sdp);
    };

    const handleWebRTCCandidate = async (message: any) => {
      await webrtcService.handleIceCandidate(message.payload);
    };

    signalingService.on('INCOMING_CALL', handleIncomingCall);
    signalingService.on('CALL_ACCEPT', handleCallAccepted);
    signalingService.on('CALL_REJECT', handleCallRejected);
    signalingService.on('CALL_END', handleCallEnded);
    signalingService.on('WEBRTC_OFFER', handleWebRTCOffer);
    signalingService.on('WEBRTC_ANSWER', handleWebRTCAnswer);
    signalingService.on('WEBRTC_CANDIDATE', handleWebRTCCandidate);

    return () => {
      signalingService.off('INCOMING_CALL', handleIncomingCall);
      signalingService.off('CALL_ACCEPT', handleCallAccepted);
      signalingService.off('CALL_REJECT', handleCallRejected);
      signalingService.off('CALL_END', handleCallEnded);
      signalingService.off('WEBRTC_OFFER', handleWebRTCOffer);
      signalingService.off('WEBRTC_ANSWER', handleWebRTCAnswer);
      signalingService.off('WEBRTC_CANDIDATE', handleWebRTCCandidate);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const initiateCall = useCallback(async (userId: number, userName?: string): Promise<boolean> => {
    try {
      await webrtcService.setupLocalMedia();

      webrtcService.createPeerConnection(userId);

      callState.startCall(userId, userName, true);

      signalingService.send({
        type: 'CALL_INIT',
        to: userId
      });

      console.log(`📹 Initiated call to user ${userId}`);
      return true;
    } catch (error: any) {
      console.error('Failed to initiate call:', error);
      alert(`Failed to start call: ${error.message}`);
      callState.endCall();
      return false;
    }
  }, [callState]);

  const answerCall = useCallback(async () => {
    try {
      await webrtcService.setupLocalMedia();

      if (callState.remoteUserId) {
        webrtcService.createPeerConnection(callState.remoteUserId);

        signalingService.send({
          type: 'CALL_ACCEPT',
          to: callState.remoteUserId
        });

        callState.setCallState('connecting');
        console.log(`✅ Answered call from user ${callState.remoteUserId}`);
      }
    } catch (error: any) {
      console.error('Failed to answer call:', error);
      alert(`Failed to answer call: ${error.message}`);
      rejectCall();
    }
  }, [callState]);

  const rejectCall = useCallback(() => {
    if (callState.remoteUserId) {
      signalingService.send({
        type: 'CALL_REJECT',
        to: callState.remoteUserId,
        payload: { reason: 'DECLINED' }
      });
    }
    callState.endCall();
    webrtcService.cleanup();
  }, [callState]);

  const endCall = useCallback(() => {
    if (callState.remoteUserId) {
      signalingService.send({
        type: 'CALL_END',
        to: callState.remoteUserId
      });
    }
    callState.endCall();
    webrtcService.cleanup();
  }, [callState]);

  const toggleVideo = useCallback(() => {
    const enabled = webrtcService.toggleVideo();
    callState.setMediaSettings({ videoEnabled: enabled });
  }, [callState]);

  const toggleAudio = useCallback(() => {
    const enabled = webrtcService.toggleAudio();
    callState.setMediaSettings({ audioEnabled: enabled });
  }, [callState]);

  const toggleScreenShare = useCallback(async () => {
    try {
      if (!callState.screenShareEnabled) {
        await webrtcService.startScreenShare();
        callState.setMediaSettings({ screenShareEnabled: true });
      } else {
        webrtcService.stopScreenShare();
        callState.setMediaSettings({ screenShareEnabled: false });
      }
    } catch (error: any) {
      console.error('Screen share error:', error);
      alert(`Screen share error: ${error.message}`);
    }
  }, [callState]);

  return {
    ...callState,
    initiateCall,
    answerCall,
    rejectCall,
    endCall,
    toggleVideo,
    toggleAudio,
    toggleScreenShare,
  };
};

