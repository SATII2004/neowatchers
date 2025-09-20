import React from 'react';

const AsteroidList = ({ asteroids, onAsteroidSelect }) => {
  return (
    <div className="asteroid-list">
      <h2>Asteroids Near Earth</h2>
      <ul>
        {asteroids.map(asteroid => (
          <li key={asteroid.id} onClick={() => onAsteroidSelect(asteroid)}>
            {asteroid.name}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AsteroidList;