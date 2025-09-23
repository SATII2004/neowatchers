import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color } from 'three';

const ImpactExplosion = ({ position }) => {
  const meshRef = useRef();
  const life = useRef(1.0); // Start with a life of 1 (100%)

  useFrame((state, delta) => {
    if (life.current > 0) {
      // Decrease life over time. The number controls the speed of the fade.
      life.current -= delta * 1.5;

      // Make the sphere expand rapidly
      meshRef.current.scale.x += delta * 10;
      meshRef.current.scale.y += delta * 10;
      meshRef.current.scale.z += delta * 10;
      
      // Fade out the color
      meshRef.current.material.opacity = life.current;
    }
  });

  // Render null when the animation is done
  if (life.current <= 0) {
    return null;
  }

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[0.1, 16, 16]} />
      <meshBasicMaterial 
        color={new Color("yellow")} // The color of the flash
        transparent 
        opacity={1} 
        toneMapped={false} 
      />
    </mesh>
  );
};

export default ImpactExplosion;