import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Modal from 'react-modal';
import DatePicker from 'react-datepicker';
import Navbar from './components/Navbar';
import AsteroidList from './components/AsteroidList';
import SpaceScene from './components/SpaceScene';
import InfoPanel from './components/InfoPanel';
import AuthPage from './components/AuthPage';
import './App.css';
import 'react-datepicker/dist/react-datepicker.css';

Modal.setAppElement('#root');

// --- API CONFIGURATION ---
// Changed from localhost to your live Render URL
const BACKEND_URL = "https://neowatcher-backend.onrender.com";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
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

  // --- FETCH DATA ---
  useEffect(() => {
    if (!isAuthenticated) return;

    setIsLoading(true);
    setError(null); // Clear previous errors
    const formattedDate = queryDate.toISOString().split('T')[0];
    
    axios.get(`${BACKEND_URL}/api/asteroids?date=${formattedDate}`)
      .then(response => {
        setAsteroids(response.data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Fetch Error:", err);
        setError("Establishing satellite link... (Backend may be waking up)");
        setIsLoading(false);
      });
  }, [queryDate, isAuthenticated]);

  // --- FILTERING LOGIC ---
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
  
  // --- HANDLERS ---
  const handleAsteroidSelect = (asteroid) => {
    setIsDetailsLoading(true);
    setIsModalOpen(true);
    setSelectedAsteroid(null);

    axios.get(`${BACKEND_URL}/api/asteroids/${asteroid.id}`)
      .then(response => {
        setSelectedAsteroid(response.data);
        setIsDetailsLoading(false);
      })
      .catch(err => {
        console.error("Details Fetch Error:", err);
        setIsDetailsLoading(false);
      });
  };

  const startMusic = () => {
    const ambientSound = new Audio('/ambient.mp3');
    ambientSound.loop = true;
    ambientSound.volume = 0.3;
    ambientSound.play().catch(e => console.log("Audio play blocked by browser."));
    setMusicStarted(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setSelectedAsteroid(null);
    setAsteroids([]);
  };

  // --- CONDITIONAL RENDERING ---
  if (!isAuthenticated) {
    return <AuthPage onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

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

      <div className="sidebar-overlay glass-effect">
        <div className="sidebar-header">
           <h2>Observatory Feed</h2>
           <button className="logout-btn" onClick={handleLogout}>Exit Orbit</button>
        </div>
        
        <div className="date-picker-container">
          <label>Observation Date:</label>
          <DatePicker selected={queryDate} onChange={(date) => setQueryDate(date)} />
        </div>
        
        <div className="controls-container">
          <div>
            <label>Filter By:</label>
            <select value={sortKey} onChange={(e) => setSortKey(e.target.value)}>
              <option value="name">Name</option>
              <option value="size">Largest</option>
              <option value="missDistance">Closest</option>
            </select>
          </div>
          <div>
            <label className="checkbox-label">
              <input type="checkbox" checked={showHazardousOnly} onChange={(e) => setShowHazardousOnly(e.target.checked)} />
              Hazardous
            </label>
          </div>
        </div>

        {isLoading && <div className="loading-spinner">Scanning Deep Space...</div>}
        {error && <p className="error-message">{error}</p>}
        
        {!isLoading && !error && (
          <AsteroidList
            asteroids={filteredAndSortedAsteroids}
            onAsteroidSelect={handleAsteroidSelect}
            selectedAsteroid={selectedAsteroid}
          />
        )}
        
        {!musicStarted && (
          <button className="music-button" onClick={startMusic}>
            🔊 Initialize Ambient Comms
          </button>
        )}
      </div>
      
      <Modal
        isOpen={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        className="modal-glass"
        overlayClassName="modal-overlay"
      >
        {isDetailsLoading || !selectedAsteroid ? (
          <div className="loading-spinner">Analyzing Data...</div>
        ) : (
          <InfoPanel asteroidData={selectedAsteroid} />
        )}
        <button className="close-button" onClick={() => setIsModalOpen(false)}>Return to Viewport</button>
      </Modal>
    </>
  );
}

export default App;