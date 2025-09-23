import React, { useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { TextureLoader } from 'three';
import { Decal, useTexture } from '@react-three/drei';
import EarthDayMap from '../assets/earth-day-map.jpg';
import ImpactDecalTexture from '../assets/impact-decal.png'; // <-- Import decal texture

const Earth = ({ impacts }) => { // <-- Accept impacts as a prop
  const earthRef = useRef();
  const colorMap = useLoader(TextureLoader, EarthDayMap);
  const decalTexture = useTexture(ImpactDecalTexture); // <-- Load the decal texture

  useFrame(({ clock }) => {
    earthRef.current.rotation.y = clock.getElapsedTime() / 6;
  });

  return (
    <mesh ref={earthRef}>
      <sphereGeometry args={[2, 32, 32]} />
      <meshStandardMaterial map={colorMap} />

      {/* Loop through the impacts and render a Decal for each one */}
      {impacts.map((impact, index) => (
        <Decal
          key={index}
          position={impact.position}
          rotation={impact.rotation}
          scale={0.3} // Size of the scorch mark
        >
          {/* A decal is a mesh that wraps around another mesh */}
          <meshBasicMaterial 
            map={decalTexture}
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