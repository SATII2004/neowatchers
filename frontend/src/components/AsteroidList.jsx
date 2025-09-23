import React from 'react';

const AsteroidList = ({ asteroids, onAsteroidSelect, selectedAsteroid }) => {
  return (
    <div className="asteroid-list">
      <h2>Asteroids Near Earth</h2>
      <ul>
        {asteroids.map(asteroid => (
          <li 
      key={asteroid.id} 
      onClick={() => onAsteroidSelect(asteroid)}
      className={selectedAsteroid?.asteroid?.id === asteroid.id ? 'selected' : ''}
    >
        {asteroid.name}
    </li>
          
        ))}
      </ul>
    </div>
  );
};

export default AsteroidList;