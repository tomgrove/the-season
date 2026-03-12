import React, { useState, useEffect } from 'react';
import { storyletAPI, gameAPI } from '../api';
import './LocationHeader.css';

function LocationHeader({ player, onMove }) {
  const [locations, setLocations] = useState([]);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    storyletAPI.getLocations()
      .then((data) => setLocations(data.locations || data || []))
      .catch(() => {});
  }, []);

  const currentLocation = player?.currentLocation || player?.current_location || '';

  const handleMove = async (loc) => {
    if (loc === currentLocation || moving) return;
    setMoving(true);
    try {
      await gameAPI.move({ location: loc });
      onMove();
    } catch {
      // silently ignore
    } finally {
      setMoving(false);
    }
  };

  const currentLocData = locations.find(
    (l) => l.name === currentLocation || l.id === currentLocation
  );

  return (
    <div className="location-header">
      <div className="location-current">
        <h2 className="location-name">{currentLocData?.name || currentLocation || 'Hartfield'}</h2>
        {currentLocData?.description && (
          <p className="location-description">{currentLocData.description}</p>
        )}
      </div>

      {locations.length > 0 && (
        <>
          <div className="location-tabs">
            {locations.map((loc) => {
              const locId = loc.id || loc;
              const locName = loc.name || loc;
              const isActive = locId === currentLocation;
              return (
                <button
                  key={locId}
                  className={`location-tab${isActive ? ' active' : ''}`}
                  onClick={() => handleMove(locId)}
                  disabled={isActive || moving}
                >
                  {locName}
                </button>
              );
            })}
          </div>
          <p className="location-cost-hint">Moving costs 1 ☽ call</p>
        </>
      )}
    </div>
  );
}

export default LocationHeader;
