import { signalingService } from './SignalingService';

const ICE_SERVERS = [
  {
    urls: "stun:stun.relay.metered.ca:80",
  },
  {
    urls: "turn:global.relay.metered.ca:80",
    username: "dc3b621133da57ab1e5cb295",
    credential: "Vn3p9XZif7dm5n6k",
  },
  {
    urls: "turn:global.relay.metered.ca:80?transport=tcp",
    username: "dc3b621133da57ab1e5cb295",
    credential: "Vn3p9XZif7dm5n6k",
  },
  {
    urls: "turn:global.relay.metered.ca:443",
    username: "dc3b621133da57ab1e5cb295",
    credential: "Vn3p9XZif7dm5n6k",
  },
  {
    urls: "turns:global.relay.metered.ca:443?transport=tcp",
    username: "dc3b621133da57ab1e5cb295",
    credential: "Vn3p9XZif7dm5n6k",
  },
];

export class WebRTCService {
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private remoteStream: MediaStream | null = null;
  private remoteUserId: number | null = null;
  private iceCandidateBuffer: RTCIceCandidateInit[] = [];
  private remoteDescriptionSet: boolean = false;

  // Callbacks
  onRemoteStream?: (stream: MediaStream) => void;
  onConnectionStateChange?: (state: RTCPeerConnectionState) => void;
  onIceConnectionStateChange?: (state: RTCIceConnectionState) => void;

  async setupLocalMedia(): Promise<MediaStream> {
    try {
      if (this.localStream) {
        this.localStream.getTracks().forEach(track => track.stop());
      }

      const constraints = {
        video: {
          width: { min: 640, ideal: 1280, max: 1920 },
          height: { min: 480, ideal: 720, max: 1080 },
          frameRate: { min: 15, ideal: 30, max: 60 },
          facingMode: 'user'
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 48000
        }
      };

      this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log('📹 Local media setup complete');
      return this.localStream;
    } catch (error: any) {
      console.error('❌ Media access error:', error);
      throw new Error(`Не удалось получить доступ к камере/микрофону: ${error.message}`);
    }
  }

  createPeerConnection(remoteUserId: number) {
    this.remoteUserId = remoteUserId;
    this.remoteDescriptionSet = false;
    this.iceCandidateBuffer = [];

    const config: RTCConfiguration = {
      iceServers: ICE_SERVERS,
      iceCandidatePoolSize: 10,
      bundlePolicy: 'max-bundle',
      rtcpMuxPolicy: 'require'
    };

    this.peerConnection = new RTCPeerConnection(config);

    // Add local tracks to peer connection
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        this.peerConnection!.addTrack(track, this.localStream!);
      });
    }

    // Set up event handlers
    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate && event.candidate.candidate.trim() !== '') {
        signalingService.send({
          type: 'WEBRTC_CANDIDATE',
          to: remoteUserId,
          payload: {
            candidate: event.candidate.candidate,
            sdpMid: event.candidate.sdpMid,
            sdpMLineIndex: event.candidate.sdpMLineIndex,
            usernameFragment: event.candidate.usernameFragment
          }
        });
      }
    };

    this.peerConnection.ontrack = (event) => {
      console.log('📹 Received remote track:', event.track.kind);
      if (event.streams && event.streams[0]) {
        this.remoteStream = event.streams[0];
        if (this.onRemoteStream) {
          this.onRemoteStream(this.remoteStream);
        }
      }
    };

    this.peerConnection.onconnectionstatechange = () => {
      const state = this.peerConnection!.connectionState;
      console.log('🔗 Connection state:', state);
      if (this.onConnectionStateChange) {
        this.onConnectionStateChange(state);
      }
    };

    this.peerConnection.oniceconnectionstatechange = () => {
      const state = this.peerConnection!.iceConnectionState;
      console.log('🧊 ICE connection state:', state);
      if (this.onIceConnectionStateChange) {
        this.onIceConnectionStateChange(state);
      }

      if (state === 'failed') {
        // Try ICE restart
        setTimeout(() => {
          if (this.peerConnection && this.peerConnection.iceConnectionState === 'failed') {
            console.log('🔄 Attempting ICE restart...');
            this.restartIce();
          }
        }, 2000);
      }
    };

    console.log('🔗 Peer connection created');
  }

  async createOffer(): Promise<void> {
    if (!this.peerConnection) return;

    try {
      const offer = await this.peerConnection.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true
      });

      await this.peerConnection.setLocalDescription(offer);

      signalingService.send({
        type: 'WEBRTC_OFFER',
        to: this.remoteUserId!,
        payload: { sdp: offer.sdp }
      });

      console.log('📡 Sent WebRTC offer');
    } catch (error) {
      console.error('❌ Failed to create offer:', error);
      throw error;
    }
  }

  async handleOffer(sdp: string, fromUserId: number): Promise<void> {
    if (!this.peerConnection) {
      console.error('❌ Peer connection not initialized');
      return;
    }

    try {
      await this.peerConnection.setRemoteDescription(
        new RTCSessionDescription({ type: 'offer', sdp })
      );
      this.remoteDescriptionSet = true;
      console.log('✅ Remote description (offer) set');

      // Process buffered ICE candidates
      await this.processIceCandidateBuffer();

      // Create answer
      const answer = await this.peerConnection.createAnswer();
      await this.peerConnection.setLocalDescription(answer);

      signalingService.send({
        type: 'WEBRTC_ANSWER',
        to: fromUserId,
        payload: { sdp: answer.sdp }
      });

      console.log('📨 Sent WebRTC answer');
    } catch (error) {
      console.error('❌ Failed to handle offer:', error);
      throw error;
    }
  }

  async handleAnswer(sdp: string): Promise<void> {
    if (!this.peerConnection) {
      console.error('❌ Peer connection not initialized');
      return;
    }

    try {
      await this.peerConnection.setRemoteDescription(
        new RTCSessionDescription({ type: 'answer', sdp })
      );
      this.remoteDescriptionSet = true;
      console.log('✅ Remote description (answer) set');

      // Process buffered ICE candidates
      await this.processIceCandidateBuffer();
    } catch (error) {
      console.error('❌ Failed to handle answer:', error);
      throw error;
    }
  }

  async handleIceCandidate(candidateData: any): Promise<void> {
    if (!this.peerConnection) {
      console.error('❌ Peer connection not initialized');
      return;
    }

    if (!candidateData.candidate || candidateData.candidate.trim() === '') {
      return;
    }

    // Buffer candidate if remote description not set yet
    if (!this.remoteDescriptionSet) {
      this.iceCandidateBuffer.push(candidateData);
      console.log(`🎯 Buffered ICE candidate (${this.iceCandidateBuffer.length} in buffer)`);
      return;
    }

    // Add candidate immediately
    try {
      const candidate = new RTCIceCandidate(candidateData);
      await this.peerConnection.addIceCandidate(candidate);
      console.log('✅ Added ICE candidate');
    } catch (error) {
      console.warn('⚠️ Failed to add ICE candidate:', error);
    }
  }

  private async processIceCandidateBuffer() {
    if (this.iceCandidateBuffer.length === 0) return;

    console.log(`🎯 Processing ${this.iceCandidateBuffer.length} buffered ICE candidates`);

    for (const candidateData of this.iceCandidateBuffer) {
      try {
        const candidate = new RTCIceCandidate(candidateData);
        await this.peerConnection!.addIceCandidate(candidate);
      } catch (error) {
        console.warn('⚠️ Failed to add buffered candidate:', error);
      }
    }

    this.iceCandidateBuffer = [];
  }

  private async restartIce() {
    if (!this.peerConnection || !this.remoteUserId) return;

    try {
      const offer = await this.peerConnection.createOffer({ iceRestart: true });
      await this.peerConnection.setLocalDescription(offer);

      signalingService.send({
        type: 'WEBRTC_OFFER',
        to: this.remoteUserId,
        payload: { sdp: offer.sdp }
      });

      console.log('🔄 ICE restart initiated');
    } catch (error) {
      console.error('❌ ICE restart failed:', error);
    }
  }

  toggleVideo(): boolean {
    if (this.localStream) {
      const videoTrack = this.localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        return videoTrack.enabled;
      }
    }
    return false;
  }

  toggleAudio(): boolean {
    if (this.localStream) {
      const audioTrack = this.localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        return audioTrack.enabled;
      }
    }
    return false;
  }

  async startScreenShare(): Promise<void> {
    if (!this.peerConnection) return;

    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });

      const videoTrack = screenStream.getVideoTracks()[0];
      const sender = this.peerConnection.getSenders().find(
        s => s.track && s.track.kind === 'video'
      );

      if (sender) {
        await sender.replaceTrack(videoTrack);
      }

      videoTrack.addEventListener('ended', () => {
        this.stopScreenShare();
      });

      console.log('🖥️ Started screen sharing');
    } catch (error) {
      console.error('❌ Screen share error:', error);
      throw error;
    }
  }

  stopScreenShare(): void {
    if (this.localStream && this.peerConnection) {
      const videoTrack = this.localStream.getVideoTracks()[0];
      const sender = this.peerConnection.getSenders().find(
        s => s.track && s.track.kind === 'video'
      );

      if (sender && videoTrack) {
        sender.replaceTrack(videoTrack);
      }

      console.log('🖥️ Stopped screen sharing');
    }
  }

  cleanup() {
    // Stop all tracks
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }

    // Close peer connection
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }

    this.remoteStream = null;
    this.remoteUserId = null;
    this.iceCandidateBuffer = [];
    this.remoteDescriptionSet = false;

    console.log('🔄 WebRTC cleanup complete');
  }

  getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  getRemoteStream(): MediaStream | null {
    return this.remoteStream;
  }
}

export const webrtcService = new WebRTCService();

