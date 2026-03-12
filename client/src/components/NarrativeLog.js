import React, { useState, useEffect } from 'react';
import { gameAPI } from '../api';
import './NarrativeLog.css';

function NarrativeLog({ refreshKey }) {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    gameAPI.getLog()
      .then((data) => {
        const log = data.log || data.entries || data || [];
        setEntries(Array.isArray(log) ? log : []);
      })
      .catch(() => setEntries([]));
  }, [refreshKey]);

  return (
    <div className="narrative-log">
      <h3 className="narrative-log-title">Journal</h3>

      <div className="narrative-log-list">
        {entries.length === 0 ? (
          <div className="narrative-log-empty">
            Your story has yet to begin.
          </div>
        ) : (
          entries.map((entry, i) => {
            const outcome = entry.outcome || '';
            const snippet = entry.narrativeText || entry.narrative || entry.text || '';
            return (
              <div key={entry._id || entry.id || i} className="log-entry">
                {entry.storyletTitle && (
                  <div className="log-entry-title">{entry.storyletTitle}</div>
                )}
                {outcome && (
                  <div className={`log-entry-outcome ${outcome}`}>
                    {outcome}
                  </div>
                )}
                {snippet && (
                  <div className="log-entry-snippet">{snippet}</div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default NarrativeLog;
