"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef } from "react";

type ClothProps = {
  scrollProgress?: number;
};

function FabricPlane({ scrollProgress = 0 }: ClothProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { viewport } = useThree();

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(
      7.8,
      5.2,
      180,
      120
    );

    return geo;
  }, []);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,

      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uScroll: { value: 0 },
      },

      vertexShader: `
        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uScroll;

        varying vec2 vUv;
        varying float vWave;

        void main() {
          vUv = uv;

          vec3 pos = position;

          float wave1 =
            sin(pos.x * 2.1 + uTime * 1.15) *
            0.16;

          float wave2 =
            sin(pos.y * 3.2 - uTime * 0.85) *
            0.09;

          float wave3 =
            sin((pos.x + pos.y) * 3.8 + uTime * 0.7) *
            0.055;

          float mouseInfluence =
            exp(
              -distance(
                uv,
                uMouse * 0.5 + 0.5
              ) * 4.0
            );

          float mouseWave =
            sin(
              distance(
                uv,
                uMouse * 0.5 + 0.5
              ) * 22.0 - uTime * 3.0
            ) * mouseInfluence * 0.13;

          float scrollWave =
            sin(pos.x * 2.5 + uScroll * 5.0) *
            uScroll *
            0.08;

          float displacement =
            wave1 +
            wave2 +
            wave3 +
            mouseWave +
            scrollWave;

          pos.z += displacement;

          pos.x +=
            sin(pos.y * 1.7 + uTime * 0.5) *
            0.035;

          gl_Position =
            projectionMatrix *
            modelViewMatrix *
            vec4(pos, 1.0);
        }
      `,

      fragmentShader: `
        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uScroll;

        varying vec2 vUv;
        varying float vWave;

        float hash(vec2 p) {
          return fract(
            sin(
              dot(
                p,
                vec2(127.1, 311.7)
              )
            ) * 43758.5453123
          );
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);

          f = f * f * (3.0 - 2.0 * f);

          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));

          return mix(
            mix(a, b, f.x),
            mix(c, d, f.x),
            f.y
          );
        }

        void main() {

          /*
           * Base ZACH dark fabric
           */
          vec3 black =
            vec3(0.008, 0.009, 0.012);

          vec3 charcoal =
            vec3(0.025, 0.028, 0.035);

          vec3 silver =
            vec3(0.16, 0.17, 0.19);

          /*
           * Fine woven-thread pattern
           */
          float threadX =
            sin(vUv.x * 620.0);

          float threadY =
            sin(vUv.y * 620.0);

          float weave =
            (threadX + threadY) * 0.5;

          /*
           * Larger cloth variation
           */
          float fabricNoise =
            noise(vUv * 18.0);

          /*
           * Soft moving highlight
           */
          float lightSweep =
            sin(
              vUv.x * 5.5 -
              uTime * 0.55 +
              vUv.y * 2.0
            );

          lightSweep =
            smoothstep(
              0.25,
              0.95,
              lightSweep
            );

          /*
           * Vertical luxury highlight
           */
          float verticalGlow =
            smoothstep(
              0.0,
              0.55,
              1.0 - abs(vUv.x - 0.58) * 3.0
            );

          /*
           * Mouse interaction glow
           */
          float mouseDistance =
            distance(
              vUv,
              uMouse * 0.5 + 0.5
            );

          float mouseGlow =
            smoothstep(
              0.55,
              0.0,
              mouseDistance
            );

          /*
           * Combine fabric
           */
          float fabric =
            0.15 +
            fabricNoise * 0.12 +
            weave * 0.025;

          vec3 color =
            mix(
              black,
              charcoal,
              fabric
            );

          color +=
            silver *
            lightSweep *
            0.20;

          color +=
            silver *
            verticalGlow *
            0.055;

          color +=
            silver *
            mouseGlow *
            0.12;

          /*
           * Subtle crimson luxury accent
           */
          vec3 crimson =
            vec3(
              0.32,
              0.012,
              0.018
            );

          float crimsonLine =
            smoothstep(
              0.035,
              0.0,
              abs(vUv.y - 0.88)
            );

          color +=
            crimson *
            crimsonLine *
            0.75;

          /*
           * Edge fade
           */
          float edgeX =
            smoothstep(
              0.0,
              0.12,
              vUv.x
            ) *
            smoothstep(
              1.0,
              0.88,
              vUv.x
            );

          float edgeY =
            smoothstep(
              0.0,
              0.10,
              vUv.y
            ) *
            smoothstep(
              1.0,
              0.90,
              vUv.y
            );

          float alpha =
            edgeX *
            edgeY *
            0.96;

          gl_FragColor =
            vec4(color, alpha);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    if (!meshRef.current || !materialRef.current) return;

    const shader = materialRef.current;

    // `pointer` is the current API; fall back to the older `mouse`
    // name so this keeps working across @react-three/fiber versions.
    const pointer =
      (state as any).pointer ?? (state as any).mouse;

    shader.uniforms.uTime.value += delta;

    shader.uniforms.uMouse.value.x = THREE.MathUtils.lerp(
      shader.uniforms.uMouse.value.x,
      pointer?.x ?? 0,
      0.055
    );

    shader.uniforms.uMouse.value.y = THREE.MathUtils.lerp(
      shader.uniforms.uMouse.value.y,
      pointer?.y ?? 0,
      0.055
    );

    shader.uniforms.uScroll.value = THREE.MathUtils.lerp(
      shader.uniforms.uScroll.value,
      scrollProgress,
      0.06
    );

    /*
     * Gentle physical rotation
     */
    meshRef.current.rotation.y = THREE.MathUtils.lerp(
      meshRef.current.rotation.y,
      (pointer?.x ?? 0) * 0.08,
      0.035
    );

    meshRef.current.rotation.x = THREE.MathUtils.lerp(
      meshRef.current.rotation.x,
      -(pointer?.y ?? 0) * 0.035,
      0.035
    );

    /*
     * Responsive scale
     */
    const targetScale = Math.min(
      viewport.width / 7.5,
      1.12
    );

    meshRef.current.scale.lerp(
      new THREE.Vector3(
        targetScale,
        targetScale,
        targetScale
      ),
      0.04
    );
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      rotation={[-0.04, 0, 0]}
    />
  );
}

function FloatingParticles() {
  const pointsRef =
    useRef<THREE.Points>(null);

  const particles = useMemo(() => {
    const count = 420;

    const positions =
      new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] =
        (Math.random() - 0.5) * 11;

      positions[i * 3 + 1] =
        (Math.random() - 0.5) * 7;

      positions[i * 3 + 2] =
        (Math.random() - 0.5) * 3;
    }

    return positions;
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;

    pointsRef.current.rotation.y =
      state.clock.elapsedTime * 0.018;

    pointsRef.current.rotation.x =
      Math.sin(
        state.clock.elapsedTime * 0.12
      ) * 0.025;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[particles, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        size={0.018}
        transparent
        opacity={0.28}
        depthWrite={false}
      />
    </points>
  );
}

function Scene({
  scrollProgress = 0,
}: ClothProps) {
  return (
    <>
      <ambientLight intensity={0.35} />

      <directionalLight
        position={[3, 4, 5]}
        intensity={1.2}
      />

      <pointLight
        position={[-4, 1, 3]}
        intensity={1.5}
        distance={10}
      />

      <pointLight
        position={[4, -2, 2]}
        intensity={1}
        distance={8}
      />

      <FabricPlane
        scrollProgress={scrollProgress}
      />

      <FloatingParticles />
    </>
  );
}

export default function ZachScroll3D({
  scrollProgress = 0,
}: ClothProps) {
  return (
    <section
      style={{
        position: "relative",
        width: "100%",
        height: "min(680px, 75vh)",
        minHeight: "520px",
        overflow: "hidden",
        background:
          "radial-gradient(circle at 50% 40%, #15151a 0%, #070709 45%, #020203 100%)",
        borderTop:
          "1px solid rgba(255,255,255,0.06)",
        borderBottom:
          "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* Ambient glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.07), transparent 38%)",
        }}
      />

      <Canvas
        camera={{
          position: [0, 0, 7],
          fov: 42,
        }}
        dpr={[1, 1.8]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <Suspense fallback={null}>
          <Scene
            scrollProgress={scrollProgress}
          />
        </Suspense>
      </Canvas>

      {/* ZACH branding */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            textAlign: "center",
            mixBlendMode: "screen",
          }}
        >
          <div
            style={{
              fontSize:
                "clamp(58px, 11vw, 150px)",
              fontWeight: 900,
              letterSpacing:
                "0.16em",
              lineHeight: 0.85,
              color:
                "rgba(255,255,255,0.92)",
              textShadow:
                "0 0 45px rgba(255,255,255,0.10)",
            }}
          >
            ZACH
          </div>

          <div
            style={{
              marginTop: 18,
              fontSize:
                "clamp(9px, 1vw, 13px)",
              letterSpacing:
                "0.52em",
              color:
                "rgba(255,255,255,0.42)",
              textTransform:
                "uppercase",
            }}
          >
            Darkwear / New Era
          </div>
        </div>
      </div>

      {/* Bottom label */}
      <div
        style={{
          position: "absolute",
          left: 24,
          bottom: 22,
          fontSize: 9,
          letterSpacing: "0.28em",
          textTransform: "uppercase",
          color:
            "rgba(255,255,255,0.28)",
        }}
      >
        ZACH — 001
      </div>

      <div
        style={{
          position: "absolute",
          right: 24,
          bottom: 22,
          fontSize: 9,
          letterSpacing: "0.28em",
          textTransform: "uppercase",
          color:
            "rgba(255,255,255,0.28)",
        }}
      >
        Fabric / Motion
      </div>
    </section>
  );
}
