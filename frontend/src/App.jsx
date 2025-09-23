import { useState, useEffect } from 'react';
import axios from 'axios';
import Modal from 'react-modal';
import Navbar from './components/Navbar';
import AsteroidList from './components/AsteroidList';
import SpaceScene from './components/SpaceScene';
import InfoPanel from './components/InfoPanel';
import './App.css';

// This line is important for accessibility and should be outside the component
Modal.setAppElement('#root');

function App() {
  // --- STATE MANAGEMENT ---
  const [asteroids, setAsteroids] = useState([]);
  const [selectedAsteroid, setSelectedAsteroid] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- DATA FETCHING EFFECT ---
  // This runs once when the application first loads to get the main list
  useEffect(() => {
    setIsLoading(true);
    axios.get('http://localhost:8070/api/asteroids')
      .then(response => {
        setAsteroids(response.data);
        setIsLoading(false);
      })
      .catch(error => {
        console.error("Error fetching asteroid list:", error);
        setError("Could not load asteroid data. Please ensure the backend is running.");
        setIsLoading(false);
      });
  }, []);

  // --- EVENT HANDLER ---
  // This runs when an asteroid is clicked in the list or the 3D scene
  const handleAsteroidSelect = (asteroid) => {
    setIsDetailsLoading(true);
    setIsModalOpen(true);
    setSelectedAsteroid(null); // Clear previous data to ensure loading state shows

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

  // --- RENDER LOGIC ---
  return (
    <> {/* Use a Fragment because we don't need a wrapper div */}
      <Navbar />

      <div className="main-content-canvas">
        <SpaceScene 
          asteroids={asteroids} 
          onAsteroidSelect={handleAsteroidSelect}
          selectedAsteroid={selectedAsteroid}
        />
      </div>

      <div className="sidebar-overlay">
        <h2>Asteroids Near Earth</h2>
        
        {/* Conditional rendering for the initial list loading */}
        {isLoading && <p>Loading asteroids...</p>}
        {error && <p className="error-message">{error}</p>}
        
        {!isLoading && !error && (
          <AsteroidList
            asteroids={asteroids}
            onAsteroidSelect={handleAsteroidSelect}
            selectedAsteroid={selectedAsteroid}
          />
        )}
      </div>
      
      {/* --- POP-UP MODAL --- */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        style={{
          overlay: { backgroundColor: 'rgba(0, 0, 0, 0.75)', zIndex: 1000 },
          content: {
            color: 'white',
            background: '#1a1a1a',
            border: '1px solid #555',
            borderRadius: '8px',
            top: '50%', left: '50%', right: 'auto', bottom: 'auto',
            marginRight: '-50%', transform: 'translate(-50%, -50%)',
            width: '450px'
          }
        }}
      >
        {/* We use isDetailsLoading to show the loading message inside the modal */}
        {isDetailsLoading || !selectedAsteroid ? <p>Loading details...</p> : <InfoPanel asteroidData={selectedAsteroid} />}
        <button className="close-button" onClick={() => setIsModalOpen(false)}>Close</button>
      </Modal>

    </>
  );
}

export default App;