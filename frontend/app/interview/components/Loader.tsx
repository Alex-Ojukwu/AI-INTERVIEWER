"use client";

export default function Loader() {
  return (
    <div className="loader-overlay">
      <div className="loader-card">
        <div className="loader-spinner" />
        <span className="loader-label">Processing…</span>
      </div>
    </div>
  );
}
