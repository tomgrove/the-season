import React, { useState, useCallback } from 'react';
import { useAuth } from '../AuthContext';
import QualitySidebar from '../components/QualitySidebar';
import LocationHeader from '../components/LocationHeader';
import StoryletList from '../components/StoryletList';
import NarrativePanel from '../components/NarrativePanel';
import NarrativeLog from '../components/NarrativeLog';
import './GameScreen.css';

function GameScreen() {
  const { user, logout, refreshUser } = useAuth();
  const [lastOutcome, setLastOutcome] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const triggerRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
    refreshUser();
  }, [refreshUser]);

  const handleOutcome = useCallback((result) => {
    setLastOutcome(result);
    triggerRefresh();
  }, [triggerRefresh]);

  const handleMove = useCallback(() => {
    triggerRefresh();
  }, [triggerRefresh]);

  return (
    <div className="game-screen">
      <QualitySidebar player={user} />

      <div className="game-main">
        <LocationHeader player={user} onMove={handleMove} />
        <NarrativePanel outcome={lastOutcome} />
        <StoryletList
          player={user}
          onOutcome={handleOutcome}
          refreshKey={refreshKey}
        />
      </div>

      <NarrativeLog refreshKey={refreshKey} />

      <button className="game-logout" onClick={logout} title="Leave Society">
        ✕ Retire
      </button>
    </div>
  );
}

export default GameScreen;
