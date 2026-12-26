
"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment, ContactShadows } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

function Bottle({
  x,
  scale = 1,
  delay = 0
}: {
  x: number;
  scale?: number;
  delay?: number;
}) {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current) return;

    group.current.rotation.y =
      Math.sin(state.clock.elapsedTime * 0.55 + delay) * 0.18;

    group.current.rotation.z =
      Math.sin(state.clock.elapsedTime * 0.35 + delay) * 0.035;
  });

  return (
    <Float
      speed={1.4}
      rotationIntensity={0.12}
      floatIntensity={0.45}
    >
      <group ref={group} position={[x, 0, 0]} scale={scale}>
        <mesh position={[0, -0.15, 0]}>
          <cylinderGeometry args={[0.48, 0.48, 1.65, 48]} />
          <meshPhysicalMaterial
            color="#dff5ff"
            transmission={0.82}
            thickness={0.7}
            roughness={0.08}
            metalness={0.04}
            transparent
            opacity={0.8}
          />
        </mesh>

        <mesh position={[0, 0.76, 0]}>
          <cylinderGeometry args={[0.23, 0.23, 0.32, 32]} />
          <meshStandardMaterial
            color="#f8fbff"
            roughness={0.28}
          />
        </mesh>

        <mesh position={[0, 1.03, 0]}>
          <cylinderGeometry args={[0.19, 0.19, 0.24, 32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.25} />
        </mesh>

        <mesh position={[0, 1.28, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.34, 24]} />
          <meshStandardMaterial color="#ffffff" roughness={0.22} />
        </mesh>

        <mesh position={[0, -0.18, 0.247]}>
          <planeGeometry args={[0.78, 0.72]} />
          <meshStandardMaterial
            color="#ffffff"
            roughness={0.55}
          />
        </mesh>

        <mesh position={[0, -0.18, 0.255]}>
          <planeGeometry args={[0.68, 0.58]} />
          <meshStandardMaterial color="#eaf6ff" />
        </mesh>

        <mesh position={[0, -0.12, 0.263]}>
          <planeGeometry args={[0.57, 0.12]} />
          <meshBasicMaterial color="#163e70" />
        </mesh>
      </group>
    </Float>
  );
}

export default function Scene3D() {
  return (
    <div
      className="scene3d"
      aria-label="Animated 3D eyewear cleaner bottle illustration"
    >
      <Canvas camera={{ position: [0, 0, 6], fov: 38 }} dpr={[1, 1.6]}>
        <ambientLight intensity={1.3} />

        <directionalLight
          position={[4, 5, 5]}
          intensity={2.4}
        />

        <pointLight
          position={[-4, 1, 3]}
          intensity={1.2}
          color="#7cc9ff"
        />

        <Bottle x={-1.05} scale={0.82} delay={0.5} />
        <Bottle x={1.05} scale={1.08} delay={1.2} />

        <ContactShadows
          position={[0, -1.55, 0]}
          opacity={0.2}
          scale={5}
          blur={2.5}
        />

        <Environment preset="studio" />
      </Canvas>
    </div>
  );
}
