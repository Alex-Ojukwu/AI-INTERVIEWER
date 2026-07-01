# AI Virtual Interview Assistant

An intelligent virtual interview platform powered by AI, featuring real-time facial expression analysis, automated question generation, and talking avatar interaction.

## Overview

This Final Year Project implements an end-to-end AI-powered interview system that:

- Conducts automated interviews using GPT-4
- Analyzes candidate emotions in real-time using MediaPipe
- Features a talking AI avatar interviewer (D-ID)
- Transcribes responses using Whisper AI
- Generates comprehensive interview reports

## System Architecture

**Hybrid Local-Cloud Architecture:**

### Local Components (Your Laptop)
- Next.js frontend interface
- FastAPI backend server
- MediaPipe facial emotion detection
- Webcam and audio capture

### Cloud Services (APIs)
- Groq LLM (interview logic)
- Whisper (speech-to-text)
- D-ID API (talking avatar)

## Features

### Core Functionality
- AI-generated interview questions tailored to job role
- Real-time emotion and engagement tracking
- Speech-to-text transcription of answers
- Talking avatar with lip-sync and natural movements
- Comprehensive interview analytics and reports

### Technical Highlights
- WebSocket-based real-time communication
- Optimized for NVIDIA Quadro M1000M GPU
- REST API architecture
- TypeScript frontend with React
- Python backend with FastAPI

## Project Structure

```
project-root/
├── frontend/              # Next.js UI
│   ├── app/
│   │   └── interview/     # Main interview interface
│   └── lib/               # API clients and utilities
│
├── backend/               # Python FastAPI
│   ├── routers/           # API endpoints
│   ├── core/              # Business logic (LLM, Whisper)
│   ├── services/          # Face analysis, video streaming
│   ├── schemas/           # Pydantic models
│   └── models/            # ML models
│
├── cloud/                 # Cloud service configs
│   └── avatars/
│
└── docs/                  # FYP documentation
    ├── chapter1.md
    ├── chapter2.md
    ├── chapter3.md
    └── diagrams/
```

## Tech Stack

### Frontend
- **Framework**: Next.js 14 (React)
- **Language**: TypeScript
- **Styling**: CSS
- **Real-time**: WebSockets

### Backend
- **Framework**: FastAPI
- **Language**: Python 3.10+
- **AI/ML**: Groq LLM (Llama 3.3 70B), Groq Whisper (speech-to-text), DeepFace (emotion detection)
- **Computer Vision**: OpenCV, TensorFlow (via DeepFace)
- **TTS**: Microsoft Edge Neural TTS (edge-tts)
- **Database**: MongoDB (Motor async driver)



## Installation

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+
- NVIDIA GPU (for local emotion detection)
- Webcam and microphone



## Key API Endpoints

### Interview
- `POST /api/interview/start` - Start interview
- `POST /api/interview/answer/{session_id}` - Submit answer
- `GET /api/interview/status/{session_id}` - Get status
- `WS /api/interview/ws/{session_id}` - WebSocket connection

### Audio
- `POST /api/audio/transcribe` - Transcribe audio

### Emotion
- `POST /api/emotion/analyze` - Analyze emotion
- `POST /api/emotion/analyze-base64` - Analyze base64 image

### Avatar
- `POST /api/avatar/generate` - Generate avatar video



### Optional Settings

Adjust in `backend/config.py`:
- Interview duration
- Emotion confidence threshold
- Audio file size limits
- CORS origins

## Hardware Requirements

### Minimum
- Intel Core i5 or equivalent
- 8GB RAM
- NVIDIA GPU with 2GB VRAM
- Webcam and microphone

### Recommended
- Intel Core i7 or equivalent
- 16GB RAM
- NVIDIA GPU with 4GB+ VRAM
- HD webcam


## Future Enhancements

- [ ] Support for multiple languages
- [ ] Video recording and playback
- [ ] Advanced analytics dashboard
- [ ] Mobile application
- [ ] Interview templates for different roles
- [ ] Integration with HR systems

## Academic Context

**Course**: Final Year Project
**Department**: Computer Science 400 level
**Academic Year**: 2025/2026

**Key Research Areas:**
- Artificial Intelligence in HR
- Emotion Recognition
- Human-Computer Interaction
- Natural Language Processing

## License

This project is submitted as academic work for educational purposes.

## Acknowledgments

- Groq for fast LLM inference (Llama 3.3 70B) and Whisper speech-to-text
- Meta AI for the Llama 3.3 model
- Microsoft Edge Neural TTS (edge-tts) for free text-to-speech
- DeepFace for facial emotion analysis
- MongoDB Atlas for session persistence
- FastAPI and Next.js communities


