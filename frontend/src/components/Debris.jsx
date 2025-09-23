import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Icosahedron } from '@react-three/drei';
import { Color } from 'three';

const Debris = ({ position }) => {
  const debrisGroup = useRef();
  const particles = useMemo(() => {
    return Array.from({ length: 50 }).map(() => ({
      position: [0, 0, 0],
      velocity: [(Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5],
      life: 1.0,
    }));
  }, []);

  useFrame((state, delta) => {
    particles.forEach(p => {
      if (p.life > 0) {
        p.life -= delta * 0.5; // Fade over 2 seconds
        p.position[0] += p.velocity[0] * delta;
        p.position[1] += p.velocity[1] * delta;
        p.position[2] += p.velocity[2] * delta;
      }
    });
  });

  if (particles[0].life <= 0) return null;

  return (
    <group ref={debrisGroup} position={position}>
      {particles.map((p, i) => (
        <Icosahedron key={i} args={[0.05, 0]} position={p.position}>
          <meshBasicMaterial 
            color={new Color("orangered")} 
            transparent 
            opacity={p.life} 
            toneMapped={false} 
          />
        </Icosahedron>
      ))}
    </group>
  );
};

export default Debris;