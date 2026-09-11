"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

function FloatingTShirt() {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!ref.current) return;

    ref.current.rotation.y = THREE.MathUtils.lerp(
      ref.current.rotation.y,
      state.pointer.x * 0.35,
      0.05
    );

    ref.current.rotation.x = THREE.MathUtils.lerp(
      ref.current.rotation.x,
      -state.pointer.y * 0.15,
      0.05
    );

    ref.current.position.y =
      Math.sin(state.clock.elapsedTime * 1.5) * 0.12;
  });

  return (
    <group ref={ref} scale={1.15}>

      {/* BODY */}
      <mesh castShadow>
        <boxGeometry args={[2.5, 3.2, 0.65]} />
        <meshStandardMaterial
          color="#444444"
          roughness={0.28}
          metalness={0.15}
        />
      </mesh>

      {/* LEFT SLEEVE */}
      <mesh
        position={[-1.55, 0.85, 0]}
        rotation={[0, 0, -0.45]}
        castShadow
      >
        <boxGeometry args={[1.35, 0.9, 0.65]} />
        <meshStandardMaterial
          color="#303030"
          roughness={0.3}
        />
      </mesh>

      {/* RIGHT SLEEVE */}
      <mesh
        position={[1.55, 0.85, 0]}
        rotation={[0, 0, 0.45]}
        castShadow
      >
        <boxGeometry args={[1.35, 0.9, 0.65]} />
        <meshStandardMaterial
          color="#303030"
          roughness={0.3}
        />
      </mesh>

      {/* GOLD Z LOGO */}
      <mesh position={[0, 0.15, 0.38]}>
        <torusGeometry args={[0.45, 0.055, 24, 64]} />
        <meshStandardMaterial
          color="#d4b978"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* COLLAR */}
      <mesh position={[0, 1.25, 0]}>
        <torusGeometry args={[0.38, 0.08, 20, 48]} />
        <meshStandardMaterial
          color="#151515"
          roughness={0.4}
        />
      </mesh>

    </group>
  );
}

export default function Zach3DHero() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        minHeight: "520px",
      }}
    >
      <Canvas
        camera={{
          position: [0, 0, 7],
          fov: 40,
        }}
        gl={{
          antialias: true,
          alpha: false,
        }}
      >

        <color attach="background" args={["#090909"]} />

        <ambientLight intensity={1.5} />

        <directionalLight
          position={[4, 6, 6]}
          intensity={5}
        />

        <directionalLight
          position={[-4, 2, 4]}
          intensity={3}
        />

        <pointLight
          position={[0, 0, 5]}
          intensity={3}
        />

        <FloatingTShirt />

      </Canvas>
    </div>
  );
}