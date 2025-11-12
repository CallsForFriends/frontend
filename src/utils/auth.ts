import { signalingService } from '@/services/SignalingService';
import { webrtcService } from '@/services/WebRTCService';

/**
 * Полный logout с очисткой всех ресурсов
 */
export const performLogout = () => {
  // Close WebSocket connection
  signalingService.disconnect();
  
  // Clean up WebRTC resources
  webrtcService.cleanup();
  
  // Clear localStorage
  localStorage.removeItem('authToken');
  
  console.log('🚪 Logout completed - all resources cleaned up');
};


