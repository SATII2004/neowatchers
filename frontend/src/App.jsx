import { useState, useEffect } from 'react';
import axios from 'axios';
import AsteroidList from './components/AsteroidList';
import MapDisplay from './components/MapDisplay';
import './App.css';

function App() {
  const [asteroids, setAsteroids] = useState([]);
  const [selectedAsteroid, setSelectedAsteroid] = useState(null);

  useEffect(() => {
    axios.get('http://localhost:8080/api/asteroids')
      .then(response => {
        setAsteroids(response.data);
      })
      .catch(error => {
        console.error("Error fetching data:", error);
      });
  }, []);

  const handleAsteroidSelect = (asteroid) => {
    console.log("Selected asteroid:", asteroid.name);
    setSelectedAsteroid(asteroid);
  };

  return (
    <div className="app-container">
      <div className="sidebar">
        <AsteroidList 
          asteroids={asteroids} 
          onAsteroidSelect={handleAsteroidSelect} 
        />
      </div>
      <div className="main-content">
        <MapDisplay selectedAsteroid={selectedAsteroid} />
      </div>
    </div>
  );
}

export default App;