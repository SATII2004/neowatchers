import React, { useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { TextureLoader } from 'three';

const Planet = ({ textureFile, size, distanceFromSun, orbitalSpeed }) => {
  const planetRef = useRef();
  const texture = useLoader(TextureLoader, textureFile);

  useFrame(({ clock }) => {
    // This creates the circular orbit
    const angle = clock.getElapsedTime() * orbitalSpeed;
    const x = distanceFromSun * Math.cos(angle);
    const z = distanceFromSun * Math.sin(angle);
    planetRef.current.position.set(x, 0, z);
    planetRef.current.rotation.y += 0.005; // Planet's own rotation
  });

  return (
    <mesh ref={planetRef}>
      <sphereGeometry args={[size, 32, 32]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  );
};

export default Planet;