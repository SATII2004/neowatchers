import React, { useState, useRef } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { TextureLoader } from 'three';
import { Stars, OrbitControls, Ring } from '@react-three/drei';
import { EffectComposer, Bloom, GodRays } from '@react-three/postprocessing';
import Earth from './Earth';
import Asteroid from './Asteroid';
import AnimatedAsteroid from './AnimatedAsteroid';
import Planet from './Planet';

import SunTexture from '../assets/sun-map.jpg';
import MercuryTexture from '../assets/mercury-map.jpg';
import VenusTexture from '../assets/venus-map.jpg';
import MarsTexture from '../assets/mars-map.jpg';
import JupiterTexture from '../assets/jupiter-map.jpg';


const SpaceScene = ({ asteroids, onAsteroidSelect, selectedAsteroid }) => {
  const [impacts, setImpacts] = useState([]);
  const sunRef = useRef();

  const handleImpact = (position, rotation) => {
    setImpacts(prevImpacts => [...prevImpacts, { position, rotation }]);
  };

  const planets = [
    { name: 'Mercury', textureFile: MercuryTexture, size: 0.38, distance: 8, speed: 0.4 },
    { name: 'Venus', textureFile: VenusTexture, size: 0.95, distance: 12, speed: 0.25 },
    { name: 'EarthOrbit', distance: 16 },
    { name: 'Mars', textureFile: MarsTexture, size: 0.53, distance: 22, speed: 0.15 },
    { name: 'Jupiter', textureFile: JupiterTexture, size: 2.5, distance: 35, speed: 0.05 },
  ];

  return (
    <Canvas camera={{ position: [0, 20, 50], fov: 45 }}>
      <ambientLight intensity={0.1} />
      <pointLight position={[0, 0, 0]} intensity={2.5} color="white" />
      <Stars radius={200} depth={50} count={10000} factor={6} saturation={0} fade speed={1} />
      
      <mesh ref={sunRef}>
        <sphereGeometry args={[4, 32, 32]} />
        <meshBasicMaterial map={useLoader(TextureLoader, SunTexture)} toneMapped={false} />
      </mesh>

      {planets.map(planet => (
        <React.Fragment key={planet.name}>
          {planet.name !== 'EarthOrbit' && (
            <Planet 
              textureFile={planet.textureFile} 
              size={planet.size} 
              distanceFromSun={planet.distance} 
              orbitalSpeed={planet.speed} 
            />
          )}
          <Ring args={[planet.distance - 0.05, planet.distance + 0.05, 128]} rotation-x={Math.PI / 2}>
            <meshBasicMaterial color="gray" side={2} transparent opacity={0.3} />
          </Ring>
        </React.Fragment>
      ))}

      {/* Earth's Orbit */}
      <group rotation-y={Math.PI * 1.2}>
        <group position={[16, 0, 0]}>
          <Earth impacts={impacts} />
          {asteroids.map(asteroid => (
            <Asteroid key={asteroid.id} asteroidData={asteroid} onSelect={onAsteroidSelect} />
          ))}
          {selectedAsteroid && <AnimatedAsteroid selectedAsteroidData={selectedAsteroid} onImpact={handleImpact} />}
        </group>
      </group>
      
      <OrbitControls />
      {sunRef.current && (
        <EffectComposer>
          <Bloom luminanceThreshold={0.5} intensity={1.2} mipmapBlur />
          <GodRays sun={sunRef} />
        </EffectComposer>
      )}
    </Canvas>
  );
};

export default SpaceScene;