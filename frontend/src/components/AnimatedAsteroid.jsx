import React, { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import ImpactExplosion from './ImpactExplosion';
import Debris from './Debris';
import { whooshSound, explosionSound } from '../sounds'; // <-- Import sounds

const AnimatedAsteroid = ({ selectedAsteroidData, onImpact }) => {
  const meshRef = useRef();
  const progressRef = useRef(0);
  const [hasImpacted, setHasImpacted] = useState(false);

  const asteroidObject = selectedAsteroidData.asteroid;
  const scale = Math.log10(asteroidObject.estimatedDiameterMeters) * 0.1;

  const startPosition = new Vector3(10, 5, -5);
  const endPosition = new Vector3(0, 0, 2.1);

  useEffect(() => {
    progressRef.current = 0;
    setHasImpacted(false);
    if (meshRef.current) {
      meshRef.current.position.copy(startPosition);
    }
    
    // Play the whoosh sound when the animation starts
    whooshSound.currentTime = 0;
    whooshSound.play();

  }, [selectedAsteroidData]);

  useFrame((state, delta) => {
    if (progressRef.current < 1) {
      progressRef.current += delta * 0.2;
      meshRef.current.position.lerpVectors(startPosition, endPosition, progressRef.current);
    } else if (!hasImpacted) {
      // When animation finishes, trigger the impact and explosion sound
      setHasImpacted(true);
      onImpact(meshRef.current.position, meshRef.current.rotation);
      explosionSound.currentTime = 0;
      explosionSound.play();
    }
  });
  
  return hasImpacted ? (
    <>
      <ImpactExplosion position={endPosition} />
      <Debris position={endPosition} />
    </>
  ) : (
    <mesh ref={meshRef} position={startPosition} scale={scale}>
      <icosahedronGeometry args={[1, 1]} />
      <meshBasicMaterial color="orangered" toneMapped={false} />
    </mesh>
  );
};

export default AnimatedAsteroid;