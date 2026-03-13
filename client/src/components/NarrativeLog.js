import React, { useState, useEffect } from 'react';
import { gameAPI } from '../api';
import './NarrativeLog.css';

function NarrativeLog({ refreshKey }) {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    gameAPI.getLog()
      .then((data) => {
        const log = data.logs || data.log || data.entries || data || [];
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
            const snippet = entry.narrativeText || '';
            const title = entry.Storylet?.title || entry.storyletTitle || '';
            const branchTitle = entry.Branch?.title || entry.branchTitle || '';
            return (
              <div key={entry.id || i} className="log-entry">
                {title && (
                  <div className="log-entry-title">{title}</div>
                )}
                {branchTitle && (
                  <div className="log-entry-branch">{branchTitle}</div>
                )}
                {outcome && (
                  <div className={`log-entry-outcome ${outcome}`}>
                    {outcome}
                  </div>
                )}
                {snippet && (
                  <div className="log-entry-snippet">{snippet.length > 120 ? snippet.slice(0, 120) + '…' : snippet}</div>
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
