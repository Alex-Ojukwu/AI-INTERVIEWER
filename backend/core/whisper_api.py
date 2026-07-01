"""
Whisper Module - Groq Whisper API for speech-to-text transcription
"""

from groq import AsyncGroq
from pathlib import Path
from typing import Dict, Optional

from config import settings


class WhisperTranscriber:
    """
    Handles audio transcription using Groq's Whisper API
    """

    def __init__(self):
        self.client = AsyncGroq(api_key=settings.GROQ_API_KEY)
        self.model = settings.GROQ_WHISPER_MODEL

    async def transcribe(
        self,
        audio_path: Path,
        language: Optional[str] = None,
        prompt: Optional[str] = None
    ) -> Dict[str, any]:
        try:
            with open(audio_path, "rb") as audio_file:
                # Pass as (filename, file_obj) so Groq can detect the audio format
                response = await self.client.audio.transcriptions.create(
                    model=self.model,
                    file=(audio_path.name, audio_file),
                    language=language,
                    prompt=prompt,
                    response_format="json",
                )

            return {
                "text":       response.text,
                "language":   None,
                "duration":   None,
                "segments":   None,
                "confidence": None,
            }

        except Exception as e:
            print(f"Transcription error: {e}")
            raise Exception(f"Failed to transcribe audio: {e}")

    async def transcribe_with_timestamps(self, audio_path: Path) -> Dict[str, any]:
        return await self.transcribe(audio_path)
