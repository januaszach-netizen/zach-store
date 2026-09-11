"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import {
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
import * as THREE from "three";

/* =====================================================
   T-SHIRT SHAPE
   ===================================================== */

function createShirtShape() {
  const shape = new THREE.Shape();

  // Neck
  shape.moveTo(-0.38, 1.55);
  shape.quadraticCurveTo(
    0,
    1.85,
    0.38,
    1.55
  );

  // Right shoulder
  shape.lineTo(0.92, 1.28);

  // Right sleeve
  shape.lineTo(1.55, 1.02);
  shape.lineTo(1.72, 0.55);
  shape.lineTo(1.48, 0.30);

  // Right armpit
  shape.lineTo(1.05, 0.45);

  // Right side
  shape.lineTo(1.02, -1.45);

  // Bottom
  shape.quadraticCurveTo(
    1.0,
    -1.68,
    0.78,
    -1.70
  );

  shape.lineTo(-0.78, -1.70);

  shape.quadraticCurveTo(
    -1.0,
    -1.68,
    -1.02,
    -1.45
  );

  // Left side
  shape.lineTo(-1.05, 0.45);

  // Left armpit
  shape.lineTo(-1.48, 0.30);

  // Left sleeve
  shape.lineTo(-1.72, 0.55);
  shape.lineTo(-1.55, 1.02);

  // Left shoulder
  shape.lineTo(-0.92, 1.28);

  shape.lineTo(-0.38, 1.55);

  return shape;
}


/* =====================================================
   SHIRT
   ===================================================== */

function Shirt() {
  const shirt = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!shirt.current) return;

    const mouseX = state.pointer.x;
    const mouseY = state.pointer.y;

    shirt.current.rotation.y =
      THREE.MathUtils.lerp(
        shirt.current.rotation.y,
        mouseX * 0.18,
        0.05
      );

    shirt.current.rotation.x =
      THREE.MathUtils.lerp(
        shirt.current.rotation.x,
        -mouseY * 0.08,
        0.05
      );

    shirt.current.position.y =
      Math.sin(
        state.clock.elapsedTime * 0.8
      ) * 0.04;
  });

  const shape = createShirtShape();

  return (
    <group ref={shirt}>

      {/* ==========================================
          T-SHIRT BODY
         ========================================== */}

      <mesh
        position={[0, 0, -0.23]}
        castShadow
        receiveShadow
      >
        <extrudeGeometry
          args={[
            shape,
            {
              depth: 0.46,
              bevelEnabled: true,
              bevelSegments: 6,
              steps: 2,
              bevelSize: 0.055,
              bevelThickness: 0.045,
              curveSegments: 12,
            },
          ]}
        />

        <meshStandardMaterial
          color="#171717"
          roughness={0.72}
          metalness={0.02}
        />
      </mesh>


      {/* ==========================================
          SOFT FRONT PANEL
         ========================================== */}

      <mesh
        position={[0, -0.02, 0.255]}
      >
        <shapeGeometry args={[shape]} />

        <meshStandardMaterial
          color="#1d1d1d"
          roughness={0.75}
        />
      </mesh>


      {/* ==========================================
          COLLAR
         ========================================== */}

      <mesh
        position={[0, 1.55, 0.29]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry
          args={[0.27, 0.055, 20, 64]}
        />

        <meshStandardMaterial
          color="#070707"
          roughness={0.5}
        />
      </mesh>


      {/* Collar highlight */}

      <mesh
        position={[0, 1.55, 0.30]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry
          args={[0.22, 0.012, 16, 48]}
        />

        <meshStandardMaterial
          color="#3a3a3a"
          roughness={0.5}
        />
      </mesh>


      {/* ==========================================
          ZACH EMBLEM
         ========================================== */}

      <group
        position={[0, 0.15, 0.30]}
      >

        <mesh>
          <torusGeometry
            args={[0.30, 0.018, 20, 64]}
          />

          <meshStandardMaterial
            color="#c7a96b"
            metalness={0.9}
            roughness={0.18}
          />
        </mesh>

        <mesh
          position={[0, 0, 0.01]}
        >
          <circleGeometry
            args={[0.16, 48]}
          />

          <meshStandardMaterial
            color="#c7a96b"
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>

      </group>


      {/* ==========================================
          CHEST DETAIL
         ========================================== */}

      <mesh
        position={[0, -0.32, 0.285]}
      >
        <boxGeometry
          args={[0.38, 0.018, 0.018]}
        />

        <meshStandardMaterial
          color="#b9975e"
          metalness={0.8}
          roughness={0.22}
        />
      </mesh>


      {/* ==========================================
          LEFT SLEEVE SEAM
         ========================================== */}

      <mesh
        position={[-1.58, 0.55, 0.28]}
        rotation={[0, 0, -0.25]}
      >
        <torusGeometry
          args={[0.31, 0.012, 12, 32]}
        />

        <meshStandardMaterial
          color="#383838"
          roughness={0.55}
        />
      </mesh>


      {/* ==========================================
          RIGHT SLEEVE SEAM
         ========================================== */}

      <mesh
        position={[1.58, 0.55, 0.28]}
        rotation={[0, 0, 0.25]}
      >
        <torusGeometry
          args={[0.31, 0.012, 12, 32]}
        />

        <meshStandardMaterial
          color="#383838"
          roughness={0.55}
        />
      </mesh>


      {/* ==========================================
          BOTTOM HEM
         ========================================== */}

      <mesh
        position={[0, -1.66, 0.27]}
      >
        <boxGeometry
          args={[1.55, 0.025, 0.025]}
        />

        <meshStandardMaterial
          color="#343434"
          roughness={0.6}
        />
      </mesh>

    </group>
  );
}


/* =====================================================
   ORBIT
   ===================================================== */

function Orbit() {
  const orbit = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!orbit.current) return;

    orbit.current.rotation.z =
      state.clock.elapsedTime * 0.10;

    orbit.current.rotation.x =
      Math.sin(
        state.clock.elapsedTime * 0.2
      ) * 0.04;
  });

  return (
    <group ref={orbit}>

      <mesh
        rotation={[
          Math.PI / 2.4,
          0.15,
          0,
        ]}
      >
        <torusGeometry
          args={[2.35, 0.012, 16, 100]}
        />

        <meshStandardMaterial
          color="#a88b57"
          metalness={0.85}
          roughness={0.22}
          transparent
          opacity={0.38}
        />
      </mesh>


      <mesh
        rotation={[
          Math.PI / 2.1,
          -0.2,
          0.4,
        ]}
      >
        <torusGeometry
          args={[2.7, 0.008, 16, 100]}
        />

        <meshStandardMaterial
          color="#806b45"
          metalness={0.8}
          roughness={0.28}
          transparent
          opacity={0.22}
        />
      </mesh>

    </group>
  );
}


/* =====================================================
   SCENE
   ===================================================== */

function Scene({
  scrollProgress,
}: {
  scrollProgress: any;
}) {
  const scene = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!scene.current) return;

    const progress =
      scrollProgress.get();

    /*
      Smooth scroll rotation
    */

    scene.current.rotation.y =
      progress * Math.PI * 2;

    /*
      Cinematic tilt
    */

    scene.current.rotation.x =
      THREE.MathUtils.lerp(
        scene.current.rotation.x,
        Math.sin(progress * Math.PI) *
          0.08,
        0.05
      );

    /*
      Small vertical movement
    */

    scene.current.position.y =
      Math.sin(progress * Math.PI) *
      0.10;
  });

  return (
    <group ref={scene}>

      <Shirt />

      <Orbit />

    </group>
  );
}


/* =====================================================
   MAIN ZACH 3D EXPERIENCE
   ===================================================== */

export default function ZachScroll3D() {

  const sectionRef =
    useRef<HTMLDivElement>(null);

  const {
    scrollYProgress,
  } = useScroll({
    target: sectionRef,
    offset: [
      "start end",
      "end start",
    ],
  });


  /* ================================================
     HEADING MOVEMENT
     ================================================ */

  const titleY =
    useTransform(
      scrollYProgress,
      [0, 0.5, 1],
      [100, 0, -100]
    );


  const titleOpacity =
    useTransform(
      scrollYProgress,
      [0, 0.15, 0.82, 1],
      [0, 1, 1, 0]
    );


  /* ================================================
     3D SCALE
     ================================================ */

  const scale =
    useTransform(
      scrollYProgress,
      [
        0,
        0.20,
        0.50,
        0.75,
        1,
      ],
      [
        0.72,
        0.94,
        1.08,
        1,
        0.72,
      ]
    );


  return (
    <section
      ref={sectionRef}
      className="
        relative
        h-[900px]
        w-full
        overflow-hidden
        bg-[#070707]
      "
    >

      {/* ==========================================
          BACKGROUND
         ========================================== */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
        "
      >

        <div
          className="
            absolute
            left-1/2
            top-1/2
            h-[520px]
            w-[520px]
            -translate-x-1/2
            -translate-y-1/2
            rounded-full
            bg-[#c7a96b]/10
            blur-[150px]
          "
        />

        <div
          className="
            absolute
            left-[15%]
            top-[35%]
            h-[200px]
            w-[200px]
            rounded-full
            bg-white/[0.025]
            blur-[100px]
          "
        />

      </div>


      {/* ==========================================
          TEXT
         ========================================== */}

      <motion.div
        style={{
          y: titleY,
          opacity: titleOpacity,
        }}
        className="
          pointer-events-none
          absolute
          left-0
          top-24
          z-20
          w-full
          text-center
        "
      >

        <p
          className="
            mb-5
            text-[9px]
            tracking-[0.55em]
            text-[#c7a96b]
          "
        >
          ZACH DARKWEAR
        </p>


        <h2
          className="
            font-serif
            text-5xl
            uppercase
            leading-[0.9]
            tracking-[-0.035em]
            text-white
            md:text-7xl
          "
        >
          Built Different.
        </h2>


        <p
          className="
            mx-auto
            mt-6
            max-w-[420px]
            text-[10px]
            uppercase
            leading-6
            tracking-[0.22em]
            text-white/35
          "
        >
          Scroll to explore the ZACH silhouette.
        </p>

      </motion.div>


      {/* ==========================================
          3D CANVAS
         ========================================== */}

      <motion.div
        style={{
          scale,
        }}
        className="
          absolute
          inset-0
        "
      >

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

          <color
            attach="background"
            args={["#070707"]}
          />


          {/* Main light */}

          <ambientLight
            intensity={1.15}
          />


          {/* Key light */}

          <directionalLight
            position={[4, 5, 7]}
            intensity={4.5}
          />


          {/* Rim light */}

          <directionalLight
            position={[-5, 2, 4]}
            intensity={2.8}
          />


          {/* Top light */}

          <pointLight
            position={[0, 5, 2]}
            intensity={2}
          />


          {/* Front fill */}

          <pointLight
            position={[0, 0, 6]}
            intensity={1.5}
          />


          <Scene
            scrollProgress={
              scrollYProgress
            }
          />

        </Canvas>

      </motion.div>


      {/* ==========================================
          BOTTOM SCROLL INDICATOR
         ========================================== */}

      <motion.div
        style={{
          opacity: titleOpacity,
        }}
        className="
          absolute
          bottom-16
          left-0
          z-20
          w-full
          text-center
        "
      >

        <p
          className="
            text-[9px]
            uppercase
            tracking-[0.45em]
            text-white/30
          "
        >
          Scroll to explore
        </p>


        <div
          className="
            mx-auto
            mt-4
            h-12
            w-px
            bg-gradient-to-b
            from-[#c7a96b]
            to-transparent
          "
        />

      </motion.div>

    </section>
  );
}