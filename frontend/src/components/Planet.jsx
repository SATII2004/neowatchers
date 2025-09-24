import React, { useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { TextureLoader } from 'three';

const Planet = ({ textureFile, size, distanceFromSun, orbitalSpeed, ring }) => {
  const planetRef = useRef();
  const texture = useLoader(TextureLoader, textureFile);
  const ringTexture = ring ? useLoader(TextureLoader, ring.textureFile) : null;

  useFrame(({ clock }) => {
    const angle = clock.getElapsedTime() * orbitalSpeed;
    const x = distanceFromSun * Math.cos(angle);
    const z = distanceFromSun * Math.sin(angle);
    planetRef.current.position.set(x, 0, z);
    planetRef.current.rotation.y += 0.005;
  });

  return (
    <group ref={planetRef}>
      {/* The Planet Mesh */}
      <mesh>
        <sphereGeometry args={[size, 32, 32]} />
        <meshBasicMaterial map={texture} />
      </mesh>
      
      {/* Conditionally render the rings */}
      {ring && (
        <mesh rotation-x={Math.PI / 2}>
          <ringGeometry args={[ring.innerRadius, ring.outerRadius, 64]} />
          <meshBasicMaterial map={ringTexture} side={2} transparent />
        </mesh>
      )}
    </group>
  );
};

export default Planet;