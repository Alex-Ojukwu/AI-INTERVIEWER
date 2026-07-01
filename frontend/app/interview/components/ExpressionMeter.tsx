"use client";

import { IconCamera } from "@/lib/icons";

const EMOTION_COLORS: Record<string, string> = {
  happy:    "#10b981",
  neutral:  "#3b82f6",
  angry:    "#ef4444",
  fear:     "#8b5cf6",
  disgust:  "#f97316",
  surprise: "#f59e0b",
  sad:      "#64748b",
};

interface ExpressionMeterProps {
  emotionData: any;
}

export default function ExpressionMeter({ emotionData }: ExpressionMeterProps) {
  if (!emotionData || !emotionData.face_detected) {
    return (
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Expression Analysis</span>
        </div>
        <div className="emotion-empty">
          <IconCamera size={16} />
          No face detected
        </div>
      </div>
    );
  }

  const emotions      = emotionData.emotions || {};
  const dominant      = emotionData.dominant_emotion as string;
  const dominantColor = EMOTION_COLORS[dominant] ?? "#818cf8";

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">Expression Analysis</span>
        <span
          className="dominant-badge"
          style={{
            color: dominantColor,
            borderColor: `${dominantColor}33`,
            background: `${dominantColor}18`,
          }}
        >
          <span className="dominant-dot" style={{ background: dominantColor }} />
          {dominant}
        </span>
      </div>

      <div className="emotion-list">
        {Object.entries(emotions).map(([emotion, value]: [string, any]) => {
          const pct   = Math.round(value * 100);
          const color = EMOTION_COLORS[emotion] ?? "#818cf8";
          return (
            <div key={emotion} className="emotion-row">
              <span className="emotion-name-text">{emotion}</span>
              <div className="emotion-track">
                <div
                  className="emotion-fill"
                  style={{ width: `${pct}%`, background: color }}
                />
              </div>
              <span className="emotion-pct">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
