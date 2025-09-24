import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Decal, useTexture } from '@react-three/drei';
import EarthDayMap from '../assets/earth-day-map.jpg';
import ImpactDecalTexture from '../assets/impact-decal.png';

const Earth = ({ impacts }) => {
  const earthRef = useRef();
  // Optimized: Load both textures with a single, efficient hook call
  const [colorMap, decalTexture] = useTexture([EarthDayMap, ImpactDecalTexture]);

  useFrame(({ clock }) => {
    earthRef.current.rotation.y = clock.getElapsedTime() / 6;
  });

  return (
    <mesh ref={earthRef}>
      <sphereGeometry args={[2, 32, 32]} />
      {/* UPDATED: Changed material to make the Earth brighter */}
      <meshBasicMaterial map={colorMap} />

      {/* Loop through impacts and render a Decal for each one */}
      {impacts.map((impact, index) => (
        <Decal
          key={index}
          position={impact.position}
          rotation={impact.rotation}
          scale={0.3} // Size of the scorch mark
          map={decalTexture} // Apply the decal texture directly here
        >
          {/* This inner material just configures the decal's rendering properties */}
          <meshBasicMaterial
            polygonOffset
            polygonOffsetFactor={-4}
            transparent
            depthTest={false}
          />
        </Decal>
      ))}
    </mesh>
  );
};

export default Earth;