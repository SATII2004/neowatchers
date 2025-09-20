import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

const MapDisplay = ({ selectedAsteroid }) => {
  // We'll use a default position for the map center
  const mapCenter = [20.5937, 78.9629]; // Centered on India

  return (
    <div className="map-container">
      <MapContainer center={mapCenter} zoom={3} style={{ height: "100vh", width: "100%" }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {selectedAsteroid && (
          // IMPORTANT: The API does not give an impact location.
          // For now, we are just putting a marker at a fixed spot (London)
          // to prove the interaction works. We will make this smarter later.
          <Marker position={[51.505, -0.09]}>
            <Popup>
              You selected: <b>{selectedAsteroid.name}</b>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};

export default MapDisplay;