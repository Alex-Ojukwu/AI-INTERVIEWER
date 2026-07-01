"""
TTS Module - Microsoft Edge neural TTS (free, no API key required)
"""

import io
import edge_tts

VOICE = "en-US-JennyNeural"


async def synthesize_speech(text: str) -> bytes:
    communicate = edge_tts.Communicate(text, VOICE)
    buf = io.BytesIO()
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            buf.write(chunk["data"])
    buf.seek(0)
    audio = buf.read()
    if not audio:
        raise RuntimeError("edge-tts returned no audio")
    return audio
