import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Modal from 'react-modal';
import DatePicker from 'react-datepicker';
import Navbar from './components/Navbar';
import AsteroidList from './components/AsteroidList';
import SpaceScene from './components/SpaceScene';
import InfoPanel from './components/InfoPanel';
import './App.css';
import 'react-datepicker/dist/react-datepicker.css';

Modal.setAppElement('#root');

function App() {
  const [asteroids, setAsteroids] = useState([]);
  const [selectedAsteroid, setSelectedAsteroid] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  const [queryDate, setQueryDate] = useState(new Date());
  const [sortKey, setSortKey] = useState('name');
  const [showHazardousOnly, setShowHazardousOnly] = useState(false);
  const [musicStarted, setMusicStarted] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    const formattedDate = queryDate.toISOString().split('T')[0];
    
    axios.get(`http://localhost:8070/api/asteroids?date=${formattedDate}`)
      .then(response => {
        setAsteroids(response.data);
        setIsLoading(false);
      })
      .catch(error => {
        console.error("Error fetching asteroid list:", error);
        setError("Could not load asteroid data. Please ensure the backend is running.");
        setIsLoading(false);
      });
  }, [queryDate]);

  const filteredAndSortedAsteroids = useMemo(() => {
    return asteroids
      .filter(a => !showHazardousOnly || a.potentiallyHazardous)
      .sort((a, b) => {
        if (sortKey === 'name') return a.name.localeCompare(b.name);
        if (sortKey === 'size') return b.estimatedDiameterMeters - a.estimatedDiameterMeters;
        if (sortKey === 'missDistance') return parseFloat(a.missDistanceKilometers) - parseFloat(b.missDistanceKilometers);
        return 0;
      });
  }, [asteroids, sortKey, showHazardousOnly]);
  
  const handleAsteroidSelect = (asteroid) => {
    setIsDetailsLoading(true);
    setIsModalOpen(true);
    setSelectedAsteroid(null);

    axios.get(`http://localhost:8070/api/asteroids/${asteroid.id}`)
      .then(response => {
        setSelectedAsteroid(response.data);
        setIsDetailsLoading(false);
      })
      .catch(error => {
        console.error("Error fetching asteroid details:", error);
        setIsDetailsLoading(false);
      });
  };

  const startMusic = () => {
    const ambientSound = new Audio('/ambient.mp3');
    ambientSound.loop = true;
    ambientSound.volume = 0.3;
    ambientSound.play();
    setMusicStarted(true);
  };

  return (
    <>
      <Navbar />

      <div className="main-content-canvas">
        <SpaceScene 
          asteroids={filteredAndSortedAsteroids} 
          onAsteroidSelect={handleAsteroidSelect}
          selectedAsteroid={selectedAsteroid}
        />
      </div>

      <div className="sidebar-overlay">
        <h2>Asteroids Near Earth</h2>
        
        <div className="date-picker-container">
          <label>Select Date:</label>
          <DatePicker selected={queryDate} onChange={(date) => setQueryDate(date)} />
        </div>
        
        <div className="controls-container">
          <div>
            <label>Sort By:</label>
            <select value={sortKey} onChange={(e) => setSortKey(e.target.value)}>
              <option value="name">Name</option>
              <option value="size">Size</option>
              <option value="missDistance">Miss Distance</option>
            </select>
          </div>
          <div>
            <label>
              <input type="checkbox" checked={showHazardousOnly} onChange={(e) => setShowHazardousOnly(e.target.checked)} />
              Hazardous Only
            </label>
          </div>
        </div>

        {isLoading && <p>Loading asteroids...</p>}
        {error && <p className="error-message">{error}</p>}
        {!isLoading && !error && (
          <AsteroidList
            asteroids={filteredAndSortedAsteroids}
            onAsteroidSelect={handleAsteroidSelect}
            selectedAsteroid={selectedAsteroid}
          />
        )}
        {!musicStarted && <button className="music-button" onClick={startMusic}>🔊 Start Ambient Sound</button>}
      </div>
      
      <Modal
        isOpen={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        style={{
          overlay: { backgroundColor: 'rgba(0, 0, 0, 0.75)', zIndex: 1000 },
          content: {
            color: 'white', background: '#1a1a1a', border: '1px solid #555',
            borderRadius: '8px', top: '50%', left: '50%', right: 'auto',
            bottom: 'auto', marginRight: '-50%', transform: 'translate(-50%, -50%)',
            width: '450px'
          }
        }}
      >
        {isDetailsLoading || !selectedAsteroid ? <p>Loading details...</p> : <InfoPanel asteroidData={selectedAsteroid} />}
        <button className="close-button" onClick={() => setIsModalOpen(false)}>Close</button>
      </Modal>
    </>
  );
}

export default App;