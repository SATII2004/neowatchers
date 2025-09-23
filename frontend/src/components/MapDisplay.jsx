// Update your MapDisplay.jsx

import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

const MapDisplay = ({ selectedAsteroid }) => {
  const mapRef = useRef();

  // Function to generate a consistent lat/lon from asteroid data
  const getAsteroidPosition = (asteroid) => {
    if (!asteroid || !asteroid.missDistanceKilometers) return null;
    
    // Simple hashing function to create a pseudo-random but stable position
    const missDist = parseFloat(asteroid.missDistanceKilometers);
    const lat = (missDist % 180) - 90; // Latitude between -90 and 90
    const lon = (missDist * 0.01 % 360) - 180; // Longitude between -180 and 180
    return [lat, lon];
  };

const position = getAsteroidPosition(selectedAsteroid ? selectedAsteroid.asteroid : null);

  // This effect will run whenever the selected asteroid changes
  useEffect(() => {
    if (position && mapRef.current) {
      // Fly to the new marker's position
      mapRef.current.flyTo(position, 5); // zoom level 5
    }
  }, [position]);


  return (
    <div className="map-container">
      <MapContainer ref={mapRef} center={[20, 0]} zoom={2} style={{ height: "100vh", width: "100%" }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {position && (
          <Marker position={position}>
            <Popup>
                <b>{selectedAsteroid.asteroid.name}</b> <br />
                Miss Distance: {parseFloat(selectedAsteroid.asteroid.missDistanceKilometers).toLocaleString()} km
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};

export default MapDisplay;