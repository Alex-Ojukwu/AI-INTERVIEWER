"""
TTS Router - ElevenLabs text-to-speech endpoint
"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel

from core.tts import synthesize_speech

router = APIRouter()


class TTSRequest(BaseModel):
    text: str


@router.post("/speak")
async def speak(request: TTSRequest):
    """Convert text to speech using ElevenLabs and return audio/mpeg bytes."""
    try:
        audio_bytes = await synthesize_speech(request.text)
        return Response(content=audio_bytes, media_type="audio/mpeg")
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TTS failed: {str(e)}")
