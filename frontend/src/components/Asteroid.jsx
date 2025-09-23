import React, { useState, useRef } from 'react';
import { useLoader, useFrame } from '@react-three/fiber';
import { TextureLoader } from 'three';
import RockTexture from '../assets/rock-texture.jpg';

const Asteroid = ({ asteroidData, onSelect }) => {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  // Load the rock texture we downloaded
  const colorMap = useLoader(TextureLoader, RockTexture);

  // --- Calculate a 3D Position ---
  // We use this simple "hashing" function to give each asteroid a unique, stable position in space.
  const position = (() => {
    const missDist = parseFloat(asteroidData.missDistanceKilometers);
    const diameter = asteroidData.estimatedDiameterMeters;

    // Use a wider radius for the asteroid field, based on miss distance
    const radius = 5 + (missDist % 5); 
    const theta = (missDist * 0.001) % (2 * Math.PI); // Angle around the y-axis
    const phi = (diameter * 0.01) % Math.PI; // Angle from the y-axis

    // Convert from spherical to Cartesian coordinates
    const x = radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.sin(theta);

    return [x, y, z];
  })();
  
  // Animate the asteroid to orbit slowly
  useFrame(({ clock }) => {
    meshRef.current.rotation.y = clock.getElapsedTime() / 10;
    meshRef.current.rotation.x = clock.getElapsedTime() / 15;
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      onClick={() => onSelect(asteroidData)} // When clicked, call the function passed from App.jsx
      onPointerOver={() => setHovered(true)} // Handle mouse hover
      onPointerOut={() => setHovered(false)}
    >
      {/* Icosahedron is a more jagged shape than a sphere, better for a rock */}
      <icosahedronGeometry args={[0.1, 0]} /> 
      <meshStandardMaterial 
        map={colorMap} 
        color={hovered ? 'yellow' : 'white'} // Glow yellow on hover
      />
    </mesh>
  );
};

export default Asteroid;