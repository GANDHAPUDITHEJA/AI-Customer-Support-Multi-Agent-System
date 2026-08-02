import React from 'react';

/**
 * Purely presentational "signature" element for the console:
 * a small animated heartbeat line paired with a pulsing dot,
 * signalling that the agent connection is alive.
 */
export default function StatusPulse({ online = true, label = 'Connected' }) {
  return (
    <div className="pulse">
      <span className={`pulse-dot ${online ? '' : 'offline'}`} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="pulse-label">{label}</div>
        {online && (
          <div className="pulse-line">
            <svg viewBox="0 0 300 20" width="100%" height="20" preserveAspectRatio="none">
              <path d="M0,10 L60,10 L72,2 L84,18 L96,10 L140,10 L152,4 L164,16 L176,10 L300,10" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
