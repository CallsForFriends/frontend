import type { SignalingMessage, SignalingMessageType } from '@/types/signaling';

type MessageHandler = (message: SignalingMessage) => void;

export class SignalingService {
  private ws: WebSocket | null = null;
  private readonly url: string;
  private token: string | null = null;
  private handlers: Map<SignalingMessageType, MessageHandler[]> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(url: string = 'ws://158.160.151.223:8080/signalling') {
    this.url = url;
  }

  connect(token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.token = token;
      
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('✅ WebSocket connected');
          this.reconnectAttempts = 0;
          
          this.send({
            type: 'AUTH',
            payload: { token },
          });
        };

        this.ws.onmessage = (event) => {
          try {
            const message: SignalingMessage = JSON.parse(event.data);
            console.log('📥 Received:', message.type, message);
            
            if (message.type === 'AUTH_SUCCESS') {
              resolve();
            } else if (message.type === 'AUTH_FAILED') {
              reject(new Error('Authentication failed'));
            }
            
            const handlers = this.handlers.get(message.type) || [];
            handlers.forEach(handler => handler(message));
          } catch (error) {
            console.error('Failed to parse message:', error);
          }
        };

        this.ws.onerror = (error) => {
          console.error('❌ WebSocket error:', error);
          reject(error);
        };

        this.ws.onclose = (event) => {
          console.log('❌ WebSocket closed:', event.code, event.reason);
          this.handleDisconnect();
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    
    this.handlers.clear();
  }

  send(message: SignalingMessage) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error('❌ Cannot send message: WebSocket not connected');
      return false;
    }

    const messageStr = JSON.stringify(message);
    this.ws.send(messageStr);
    console.log('📤 Sent:', message.type, message);
    return true;
  }

  on(type: SignalingMessageType, handler: MessageHandler) {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, []);
    }
    this.handlers.get(type)!.push(handler);
  }

  off(type: SignalingMessageType, handler: MessageHandler) {
    const handlers = this.handlers.get(type);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  private handleDisconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts && this.token) {
      this.reconnectAttempts++;
      console.log(`🔄 Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      
      this.reconnectTimeout = setTimeout(() => {
        this.connect(this.token!).catch(() => {
          console.error('Reconnection failed');
        });
      }, 2000 * this.reconnectAttempts);
    }
  }
}

export const signalingService = new SignalingService();

