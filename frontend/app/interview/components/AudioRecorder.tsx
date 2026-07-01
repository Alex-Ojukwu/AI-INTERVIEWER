"use client";

import { useState, useRef } from "react";
import { IconMic } from "@/lib/icons";
import { transcribeAudio } from "@/lib/api";
import { startRecording, stopRecording, getAudioExtension } from "@/lib/recorder";

interface AudioRecorderProps {
  onTranscriptionComplete: (text: string) => void;
  disabled?: boolean;
  mode?: "panel" | "inline";
  showHint?: boolean;
}

export default function AudioRecorder({
  onTranscriptionComplete,
  disabled = false,
  mode = "panel",
  showHint = false,
}: AudioRecorderProps) {
  const [isRecording, setIsRecording]   = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recordError, setRecordError]   = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef   = useRef<Blob[]>([]);
  const mimeTypeRef      = useRef<string>("audio/webm");

  const handleStartRecording = async () => {
    setRecordError(null);
    try {
      const { recorder, mimeType } = await startRecording();
      mediaRecorderRef.current = recorder;
      mimeTypeRef.current = mimeType;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };
      recorder.onstop = handleRecordingStop;

      setIsRecording(true);
    } catch (error) {
      console.error("Failed to start recording:", error);
      setRecordError("Microphone access denied. Please allow microphone permission and try again.");
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current) {
      stopRecording(mediaRecorderRef.current);
      setIsRecording(false);
    }
  };

  const handleRecordingStop = async () => {
    setIsProcessing(true);
    setRecordError(null);
    try {
      const mimeType = mimeTypeRef.current;
      const ext      = getAudioExtension(mimeType);
      const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
      const formData  = new FormData();
      formData.append("audio", audioBlob, `recording.${ext}`);

      const result = await transcribeAudio(formData);
      if (result.success && result.transcription?.trim()) {
        onTranscriptionComplete(result.transcription);
      } else {
        setRecordError("No speech detected. Please try recording again.");
      }
    } catch (error) {
      console.error("Transcription error:", error);
      setRecordError("Transcription failed. Please try again.");
    } finally {
      setIsProcessing(false);
      audioChunksRef.current = [];
    }
  };

  if (mode === "inline") {
    return (
      <div className="inline-recorder">
        {showHint && !isRecording && !isProcessing && (
          <div className="mic-hint">
            tap to answer
            <span className="mic-hint-arrow" />
          </div>
        )}
        {!isRecording && !isProcessing && (
          <button
            onClick={handleStartRecording}
            disabled={disabled}
            className="ctrl-mic-btn"
            title="Start Recording"
          >
            <IconMic size={22} />
          </button>
        )}
        {isRecording && (
          <button onClick={handleStopRecording} className="ctrl-mic-btn ctrl-mic-active" title="Stop Recording">
            <span className="rec-dot" />
          </button>
        )}
        {isProcessing && (
          <div className="ctrl-mic-btn ctrl-mic-processing">
            <div className="loader-spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
          </div>
        )}
        {recordError && <p className="ctrl-rec-error">{recordError}</p>}
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">Your Answer</span>
      </div>

      <div className="recorder-body">
        {!isRecording && !isProcessing && (
          <button
            onClick={handleStartRecording}
            disabled={disabled}
            className="record-btn"
          >
            <IconMic size={16} />
            Start Recording
          </button>
        )}

        {isRecording && (
          <button onClick={handleStopRecording} className="stop-btn">
            <span className="rec-dot" />
            Stop Recording
          </button>
        )}

        {isProcessing && (
          <div className="processing-wrap">
            <div className="loader-spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
            Transcribing audio…
          </div>
        )}

        {recordError && (
          <p className="recorder-error">{recordError}</p>
        )}
      </div>
    </div>
  );
}
