"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import * as THREE from "three";

function FashionObject({
  scrollProgress,
}: {
  scrollProgress: any;
}) {
  const group = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!group.current) return;

    const progress = scrollProgress.get();

    // Scroll controlled rotation
    group.current.rotation.y = progress * Math.PI * 2;

    // Slight X rotation
    group.current.rotation.x =
      THREE.MathUtils.lerp(
        group.current.rotation.x,
        -0.08 + progress * 0.3,
        0.06
      );

    // Floating movement
    group.current.position.y =
      Math.sin(progress * Math.PI * 4) * 0.15;
  });

  return (
    <group ref={group}>

      {/* MAIN SHIRT */}
      <mesh castShadow>
        <boxGeometry args={[2.5, 3.1, 0.65]} />
        <meshStandardMaterial
          color="#343434"
          roughness={0.3}
          metalness={0.18}
        />
      </mesh>

      {/* LEFT SLEEVE */}
      <mesh
        position={[-1.55, 0.8, 0]}
        rotation={[0, 0, -0.45]}
        castShadow
      >
        <boxGeometry args={[1.3, 0.85, 0.65]} />
        <meshStandardMaterial
          color="#252525"
          roughness={0.32}
        />
      </mesh>

      {/* RIGHT SLEEVE */}
      <mesh
        position={[1.55, 0.8, 0]}
        rotation={[0, 0, 0.45]}
        castShadow
      >
        <boxGeometry args={[1.3, 0.85, 0.65]} />
        <meshStandardMaterial
          color="#252525"
          roughness={0.32}
        />
      </mesh>

      {/* COLLAR */}
      <mesh position={[0, 1.25, 0]}>
        <torusGeometry args={[0.38, 0.075, 20, 48]} />
        <meshStandardMaterial
          color="#111111"
          roughness={0.25}
        />
      </mesh>

      {/* Z LOGO */}
      <mesh position={[0, 0.1, 0.4]}>
        <torusGeometry args={[0.43, 0.055, 24, 64]} />
        <meshStandardMaterial
          color="#cbb27a"
          metalness={0.85}
          roughness={0.18}
        />
      </mesh>

      {/* ORBIT RING */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.5, 0.025, 16, 100]} />
        <meshStandardMaterial
          color="#8d7950"
          metalness={0.8}
          roughness={0.25}
        />
      </mesh>

    </group>
  );
}

function Scene({
  scrollProgress,
}: {
  scrollProgress: any;
}) {
  return (
    <Canvas
      camera={{
        position: [0, 0, 7],
        fov: 38,
      }}
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        alpha: true,
      }}
    >
      <color attach="background" args={["#080808"]} />

      <ambientLight intensity={1.4} />

      <directionalLight
        position={[4, 6, 6]}
        intensity={5}
      />

      <directionalLight
        position={[-5, 2, 4]}
        intensity={3}
      />

      <pointLight
        position={[0, 0, 5]}
        intensity={3}
      />

      <FashionObject scrollProgress={scrollProgress} />
    </Canvas>
  );
}

export default function ZachScroll3D() {
  const sectionRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const titleY = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [100, 0, -100]
  );

  const titleOpacity = useTransform(
    scrollYProgress,
    [0, 0.2, 0.8, 1],
    [0, 1, 1, 0]
  );

  const scale = useTransform(
    scrollYProgress,
    [0, 0.35, 0.7, 1],
    [0.7, 1, 1.1, 0.75]
  );

  return (
    <section
      ref={sectionRef}
      className="relative h-[900px] w-full overflow-hidden bg-[#080808]"
    >

      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#b49a68]/10 blur-[140px]" />
      </div>

      {/* TEXT */}
      <motion.div
        style={{
          y: titleY,
          opacity: titleOpacity,
        }}
        className="pointer-events-none absolute left-0 top-24 z-10 w-full text-center"
      >
        <p className="mb-4 text-[10px] tracking-[0.45em] text-[#cbb27a]">
          THE ZACH EXPERIENCE
        </p>

        <h2 className="font-serif text-5xl uppercase tracking-tight text-white md:text-7xl">
          Wear Your
          <br />
          <span className="italic text-white/40">
            Attitude.
          </span>
        </h2>

        <p className="mx-auto mt-6 max-w-md text-xs leading-6 tracking-[0.15em] text-white/40">
          Scroll to explore the collection.
        </p>
      </motion.div>

      {/* 3D */}
      <motion.div
        style={{
          scale,
        }}
        className="absolute inset-0"
      >
        <Scene scrollProgress={scrollYProgress} />
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        style={{ opacity: titleOpacity }}
        className="absolute bottom-12 left-1/2 z-10 -translate-x-1/2 text-center"
      >
        <div className="mb-3 text-[9px] tracking-[0.4em] text-white/40">
          SCROLL
        </div>

        <div className="mx-auto h-12 w-px bg-gradient-to-b from-[#cbb27a] to-transparent" />
      </motion.div>

    </section>
  );
}