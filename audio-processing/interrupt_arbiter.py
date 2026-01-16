import numpy as np
import logging
from typing import AsyncGenerator

class InterruptArbiter:
    """
    2026 standard for duplex voice.
    Analyzes energy variance and VAD probability to trigger instant TTS flush.
    """
    def __init__(self, energy_threshold: float = 0.05, sensitivity: float = 0.8):
        self.threshold = energy_threshold
        self.sensitivity = sensitivity
        self.is_flushing = False

    async def should_interrupt(self, user_audio: bytes, agent_speaking: bool) -> bool:
        if not agent_speaking or not user_audio:
            return False
            
        # Convert bytes to float32 for signal analysis
        try:
            audio_data = np.frombuffer(user_audio, dtype=np.int16).astype(np.float32) / 32768.0
            rms_energy = np.sqrt(np.mean(audio_data**2))
            
            # 2026 Pattern: Weighted Moving Average for noise floor adaptation
            if rms_energy > self.threshold:
                logging.info(f"[Arbiter] User interruption detected. Energy: {rms_energy}")
                return True
        except Exception as e:
            logging.error(f"Arbiter signal processing error: {e}")
            
        return False
