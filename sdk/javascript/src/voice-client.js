import { Room, RoomEvent, VideoPresets } from 'livekit-client';

/**
 * Dukat Voice SDK - 2026 Enterprise Edition
 * Handles low-latency WebRTC streams and agent orchestration.
 */
export class DukatVoiceClient {
  constructor(config) {
    this.tenantId = config.tenantId;
    this.baseUrl = config.baseUrl || 'https://api.dukat-voice.com';
    this.room = new Room({
      adaptiveStream: true,
      dynacast: true,
      publishDefaults: {
        audioPreset: VideoPresets.h90, // High-fidelity audio for ML accuracy
      },
    });
    this._setupListeners();
  }

  _setupListeners() {
    this.room.on(RoomEvent.TrackSubscribed, (track) => {
      if (track.kind === 'audio') {
        track.attach(); // Automatically play agent response
      }
    });
  }

  /**
   * Connect to a regional voice agent.
   * @param {string} token - JWT issued by the dukat auth-service.
   * @param {string} url - LiveKit server URL.
   */
  async connect(token, url) {
    try {
      await this.room.connect(url, token);
      console.log(`[Dukat] Connected to agent in region: ${this.room.region}`);
      
      // Enable Local Audio immediately for Neural VAD processing
      await this.room.localParticipant.setMicrophoneEnabled(true);
    } catch (error) {
      console.error('[Dukat] Connection failed', error);
      throw new Error('VOICE_CONNECTION_ERROR');
    }
  }

  async disconnect() {
    await this.room.disconnect();
  }

  /**
   * Send a real-time signal to the agent (e.g., UI-triggered interruption).
   */
  async sendSignal(type, payload) {
    const data = new TextEncoder().encode(JSON.stringify({ type, payload }));
    await this.room.localParticipant.publishData(data, { reliable: true });
  }
}
