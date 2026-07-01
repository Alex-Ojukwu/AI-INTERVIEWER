"use client";

import { useEffect, useRef, useState } from "react";
import { analyzeEmotion } from "@/lib/api";

interface WebcamFeedProps {
  onEmotionUpdate?: (emotionData: any) => void;
}

export default function WebcamFeed({ onEmotionUpdate }: WebcamFeedProps) {
  const videoRef    = useRef<HTMLVideoElement>(null);
  const canvasRef   = useRef<HTMLCanvasElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError]             = useState<string | null>(null);

  useEffect(() => {
    startWebcam();
    return () => stopWebcam();
  }, []);

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsStreaming(true);
        setError(null);
        intervalRef.current = setInterval(captureAndAnalyze, 2000);
      }
    } catch (err) {
      console.error("Error accessing webcam:", err);
      setError("Unable to access webcam. Please check permissions.");
    }
  };

  const stopWebcam = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      setIsStreaming(false);
    }
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas  = canvasRef.current;
    const video   = videoRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;

    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL("image/jpeg", 0.8);
    try {
      const result = await analyzeEmotion(imageData);
      onEmotionUpdate?.(result);
    } catch {
      // silent — emotion analysis is best-effort
    }
  };

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", background: "#000" }}>
      {error && (
        <div className="webcam-error-msg">{error}</div>
      )}

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="webcam-video"
      />

      <canvas ref={canvasRef} style={{ display: "none" }} />

      {isStreaming && (
        <div className="live-badge">
          <span className="live-dot" />
          Live
        </div>
      )}
    </div>
  );
}
