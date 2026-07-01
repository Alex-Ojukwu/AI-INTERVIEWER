"use client";

import { IconBot } from "@/lib/icons";

interface ChatBoxProps {
  question: string;
  questionNumber?: number;
}

export default function ChatBox({ question, questionNumber }: ChatBoxProps) {
  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">Current Question</span>
        {questionNumber != null && (
          <span className="q-num-badge">Q{questionNumber}</span>
        )}
      </div>

      <div className="chat-body">
        {question ? (
          <div className="ai-row">
            <div className="ai-avatar-circle">
              <IconBot size={16} />
            </div>
            <p className="ai-question-text">{question}</p>
          </div>
        ) : (
          <div className="chat-waiting">
            <span>Waiting for question…</span>
          </div>
        )}
      </div>

      <div className="chat-hint">
        Click &ldquo;Start Recording&rdquo; below to answer
      </div>
    </div>
  );
}
