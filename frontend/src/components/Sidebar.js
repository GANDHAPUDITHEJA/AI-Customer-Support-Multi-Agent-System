import React from 'react';
import StatusPulse from './StatusPulse';

const NAV_ITEMS = [
  { key: 'chat', label: 'Chat', icon: '»', index: '01' },
  { key: 'dashboard', label: 'Dashboard', icon: '◱', index: '02' },
];

export default function Sidebar({ route, onNavigate }) {
  return (
    <aside className="rail">
      <div className="rail-mark">
        <div className="rail-mark-glyph">AI</div>
        <div className="rail-mark-text">
          <span className="rail-mark-title">Customer Support Multi-Agent</span>
          <span className="rail-mark-sub">Session</span>
        </div>
      </div>

      <nav className="rail-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            className={`rail-item ${route === item.key ? 'active' : ''}`}
            onClick={() => onNavigate(item.key)}
          >
            <span className="rail-item-icon">{item.icon}</span>
            <span>{item.label}</span>
            <span className="rail-item-index">{item.index}</span>
          </button>
        ))}
      </nav>

      <div className="rail-footer">
        <StatusPulse online label="Agent online" />
      </div>
    </aside>
  );
}
