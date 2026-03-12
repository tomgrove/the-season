import React from 'react';
import './NarrativePanel.css';

function NarrativePanel({ outcome }) {
  if (!outcome) {
    return (
      <div className="narrative-panel">
        <div className="narrative-welcome">
          <h3>Welcome to the Season</h3>
          <p>
            The candlelight flickers across the assembly rooms. Choose an opportunity
            above to begin your evening's adventure.
          </p>
        </div>
      </div>
    );
  }

  const badgeClass = outcome.outcome === 'success'
    ? 'success'
    : outcome.outcome === 'failure'
      ? 'failure'
      : outcome.outcome === 'error'
        ? 'error'
        : 'success';

  const badgeLabel = outcome.outcome === 'error'
    ? 'Error'
    : outcome.outcome === 'success'
      ? 'Success'
      : outcome.outcome === 'failure'
        ? 'Failure'
        : outcome.outcome || 'Result';

  return (
    <div className="narrative-panel">
      <span className={`narrative-outcome-badge ${badgeClass}`}>
        {badgeLabel}
      </span>

      {outcome.narrativeText && (
        <div className="narrative-text">{outcome.narrativeText}</div>
      )}

      {outcome.roll != null && (
        <div className="narrative-roll">
          {outcome.roll.quality || outcome.roll.challengeType || 'Skill'} check: rolled{' '}
          <strong>{outcome.roll.rolled ?? outcome.roll.roll}</strong> vs difficulty{' '}
          <strong>{outcome.roll.difficulty ?? outcome.roll.target}</strong> —{' '}
          {outcome.outcome === 'success' ? 'Success!' : 'Failure!'}
        </div>
      )}

      {outcome.qualityChanges && outcome.qualityChanges.length > 0 && (
        <div className="narrative-changes">
          {outcome.qualityChanges.map((qc, i) => {
            const val = qc.change ?? qc.value ?? qc.amount ?? 0;
            const isPositive = val > 0;
            return (
              <span
                key={i}
                className={`narrative-change ${isPositive ? 'positive' : 'negative'}`}
              >
                {isPositive ? '+' : ''}{val} {qc.name || qc.quality}
              </span>
            );
          })}
        </div>
      )}

      {outcome.relationshipChanges && outcome.relationshipChanges.length > 0 && (
        <div className="narrative-relationships">
          {outcome.relationshipChanges.map((rc, i) => {
            const val = rc.change ?? rc.value ?? rc.amount ?? 0;
            return (
              <div key={i} className="narrative-rel">
                {val > 0 ? '+' : ''}{val} {rc.aspect || 'Regard'} with {rc.npcName || rc.npc || 'Unknown'}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default NarrativePanel;
