"""
Configuration management for the application
"""

from pathlib import Path
from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "AI Virtual Interview Assistant"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # Groq API (LLM + Whisper)
    GROQ_API_KEY: str
    GROQ_MODEL: str = "llama-3.3-70b-versatile"
    GROQ_WHISPER_MODEL: str = "whisper-large-v3"

    # ElevenLabs TTS
    ELEVENLABS_API_KEY: Optional[str] = None
    ELEVENLABS_VOICE_ID: str = "21m00Tcm4TlvDq8ikWAM"  # Rachel — professional female

    # D-ID Avatar API
    DID_API_KEY: Optional[str] = None
    DID_API_URL: str = "https://api.d-id.com"

    # Server Configuration
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # CORS
    CORS_ORIGINS: str = "http://localhost:3000"

    # File Storage
    TEMP_AUDIO_DIR: Path = Path("static/temp_audio")
    MAX_AUDIO_SIZE_MB: int = 10

    # Emotion Detection
    EMOTION_MODEL_PATH: Path = Path("models/emotions_model.tflite")
    EMOTION_CONFIDENCE_THRESHOLD: float = 0.6

    # MongoDB
    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "ai_interviewer"

    # Interview Settings
    MAX_INTERVIEW_DURATION_MINUTES: int = 30
    QUESTION_TIMEOUT_SECONDS: int = 120

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True


settings = Settings()


def initialize_directories():
    settings.TEMP_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    Path("models").mkdir(exist_ok=True)


initialize_directories()
