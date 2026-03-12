import React from 'react';
import './QualitySidebar.css';

const PRIMARY_QUALITIES = ['reputation', 'wit', 'sensibility', 'prudence', 'fortune'];
const SECONDARY_QUALITIES = ['scandal', 'influence', 'accomplishment', 'mystery'];

const LABELS = {
  reputation: 'Reputation', wit: 'Wit', sensibility: 'Sensibility', prudence: 'Prudence',
  fortune: 'Fortune', scandal: 'Scandal', influence: 'Influence', accomplishment: 'Accomplishment', mystery: 'Mystery',
};

function formatOrigin(origin) {
  if (!origin) return '';
  return origin.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function QualitySidebar({ player }) {
  if (!player) return null;

  const maxPrimary = 100;
  const maxSecondary = 50;
  const calls = player.callsRemaining ?? player.calls_remaining ?? 0;
  const maxCalls = 20;
  const location = player.currentLocation ?? player.current_location ?? 'Unknown';

  return (
    <div className="quality-sidebar">
      <div className="qs-header">
        <div className="qs-display-name">{player.displayName || player.display_name || player.username}</div>
        <div className="qs-origin">{formatOrigin(player.origin)}</div>
      </div>

      <div className="qs-primary">
        <div className="qs-section-title">Qualities</div>
        {PRIMARY_QUALITIES.map((key) => {
          const val = player[key] ?? 0;
          return (
            <div key={key} className="qs-quality-item">
              <div className="qs-quality-label">
                <span>{LABELS[key]}</span>
                <span className="qs-quality-value">{val}</span>
              </div>
              <div className="qs-bar-track">
                <div
                  className="qs-bar-fill"
                  style={{ width: `${Math.min((val / maxPrimary) * 100, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="qs-secondary">
        <div className="qs-section-title">Status</div>
        {SECONDARY_QUALITIES.map((key) => {
          const val = player[key] ?? 0;
          return (
            <div key={key} className="qs-quality-item">
              <div className="qs-quality-label">
                <span>{LABELS[key]}</span>
                <span className="qs-quality-value">{val}</span>
              </div>
              <div className="qs-bar-track">
                <div
                  className="qs-bar-fill"
                  style={{ width: `${Math.min((val / maxSecondary) * 100, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="qs-calls">
        <div className="qs-calls-label">Calls Remaining</div>
        <div className="qs-calls-value">☽ {calls}/{maxCalls}</div>
      </div>

      <div className="qs-location">
        <div className="qs-location-label">Current Location</div>
        <div className="qs-location-name">{location}</div>
      </div>
    </div>
  );
}

export default QualitySidebar;
