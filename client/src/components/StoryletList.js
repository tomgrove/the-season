import React, { useState, useEffect } from 'react';
import { storyletAPI, gameAPI } from '../api';
import './StoryletList.css';

function StoryletList({ player, onOutcome, refreshKey }) {
  const [storylets, setStorylets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(null);

  useEffect(() => {
    setLoading(true);
    storyletAPI.getStorylets()
      .then((data) => setStorylets(data.storylets || data || []))
      .catch(() => setStorylets([]))
      .finally(() => setLoading(false));
  }, [refreshKey, player?.currentLocation, player?.current_location]);

  const handlePlay = async (storyletId, branchId) => {
    if (playing) return;
    setPlaying(`${storyletId}-${branchId}`);
    try {
      const result = await gameAPI.play({ storyletId, branchId });
      onOutcome(result);
    } catch (err) {
      onOutcome({
        outcome: 'error',
        narrativeText: err.response?.data?.error || 'Something went wrong.',
      });
    } finally {
      setPlaying(null);
    }
  };

  if (loading) {
    return <div className="storylet-loading">Surveying the scene…</div>;
  }

  if (storylets.length === 0) {
    return (
      <div className="storylet-empty">
        No opportunities present themselves at this time. Perhaps try another location.
      </div>
    );
  }

  return (
    <div className="storylet-list">
      {storylets.map((s) => (
        <div key={s._id || s.id} className="storylet-card">
          <h3 className="storylet-title">{s.title}</h3>
          {s.description && <p className="storylet-desc">{s.description}</p>}

          <div className="storylet-branches">
            {(s.Branches || s.branches || []).map((b) => {
              const key = `${s.id}-${b.id}`;
              const isPlaying = playing === key;
              const cost = b.cost || {};
              const challenge = b.challenge || {};
              return (
                <button
                  key={b.id}
                  className="branch-button"
                  onClick={() => handlePlay(s.id, b.id)}
                  disabled={!!playing}
                >
                  <span className="branch-title">
                    {isPlaying ? '…' : ''} {b.title}
                  </span>
                  <span className="branch-meta">
                    {cost.calls && (
                      <span className="branch-cost">{cost.calls} ☽</span>
                    )}
                    {cost.fortune && (
                      <span className="branch-cost">{cost.fortune} £</span>
                    )}
                    {challenge.quality && (
                      <span className="branch-challenge">
                        {challenge.quality} · {challenge.difficulty}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default StoryletList;
