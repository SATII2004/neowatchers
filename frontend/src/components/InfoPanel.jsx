import React, { useState, useEffect } from 'react';
import axios from 'axios';

const InfoPanel = ({ asteroidData }) => {
  // State for the slider and the simulation result
  const [deflection, setDeflection] = useState(0);
  const [simulatedMissDistance, setSimulatedMissDistance] = useState(null);

  // Reset the simulation when a new asteroid is selected
  useEffect(() => {
    setDeflection(0);
    setSimulatedMissDistance(null);
  }, [asteroidData]);

  if (!asteroidData) {
    // This case is handled by the parent, but it's good practice to keep it.
    return null;
  }

  const { asteroid, impactEnergyMegatons } = asteroidData;

  const handleSimulate = () => {
    console.log(`Simulating with deflection of ${deflection} m/s`);
    // CORRECTED PORT: Changed 8080 to 8070
    axios.post(`http://localhost:8070/api/asteroids/${asteroid.id}/simulate`, deflection, {
      headers: { 'Content-Type': 'application/json' }
    })
    .then(response => {
      setSimulatedMissDistance(response.data);
    })
    .catch(error => {
      console.error("Simulation failed:", error);
    });
  };

  return (
    <div className="info-panel">
      <h3>{asteroid.name}</h3>
      <ul>
        {/* ADDED EMOJIS for better visual appeal */}
        <li>💥 <strong>Impact Energy:</strong> {impactEnergyMegatons.toFixed(2)} Megatons of TNT</li>
        <li>🎯 <strong>Original Miss Distance:</strong> {parseFloat(asteroid.missDistanceKilometers).toLocaleString()} km</li>
        {simulatedMissDistance !== null && (
          <li className="simulated-result">
            <strong>Simulated Miss Distance:</strong> {simulatedMissDistance.toLocaleString()} km
          </li>
        )}
        <li>📅 <strong>Close Approach:</strong> {asteroid.closeApproachDate}</li>
        <li>📏 <strong>Diameter:</strong> {Math.round(asteroid.estimatedDiameterMeters)} m</li>
        <li>⚡ <strong>Velocity:</strong> {Math.round(asteroid.relativeVelocityKmph)} km/h</li>
      </ul>

      <div className="simulator">
        <h4>Deflection Simulator</h4>
        <label>Apply Velocity Change: {deflection.toFixed(1)} m/s</label>
        <input 
          type="range" 
          min="-10" 
          max="10" 
          step="0.1" 
          value={deflection}
          onChange={(e) => setDeflection(parseFloat(e.target.value))}
        />
        <button onClick={handleSimulate}>Simulate</button>
      </div>

      {asteroid.potentiallyHazardous && (
        <div className="hazard-warning">
          ⚠️ Potentially Hazardous
        </div>
      )}
    </div>
  );
};

export default InfoPanel;