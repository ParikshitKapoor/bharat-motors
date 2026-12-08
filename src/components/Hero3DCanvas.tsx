import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

interface StudioSculptureProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
  active?: boolean;
}

const SpeedformSculpture: React.FC<StudioSculptureProps> = ({
  pointerRef,
  scrollProgressRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  // Sculpted aerodynamic automotive silhouette profile extruded into a sleek studio speedform
  const bodyGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.5, -0.22);
    shape.bezierCurveTo(-2.45, 0.08, -2.05, 0.25, -1.35, 0.34);
    shape.bezierCurveTo(-0.75, 0.65, -0.1, 0.78, 0.75, 0.68);
    shape.bezierCurveTo(1.5, 0.56, 2.15, 0.32, 2.48, 0.1);
    shape.bezierCurveTo(2.58, -0.02, 2.52, -0.22, 2.32, -0.24);
    shape.lineTo(-2.5, -0.22);

    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      steps: 2,
      depth: 1.35,
      bevelEnabled: true,
      bevelThickness: 0.22,
      bevelSize: 0.16,
      bevelSegments: 12,
      curveSegments: 32,
    };

    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geo.center();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      bodyGeometry.dispose();
    };
  }, [bodyGeometry]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    const pointerX = pointerRef.current.x;
    const pointerY = pointerRef.current.y;
    const scrollProgress = scrollProgressRef.current;
    const clampedDelta = Math.min(0.05, delta);

    const targetRotY =
      -0.52 + pointerX * 0.35 + scrollProgress * 1.15 + Math.sin(t * 0.28) * 0.08;
    const targetRotX = 0.08 + pointerY * 0.12 - scrollProgress * 0.18;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      Math.min(1, clampedDelta * 3.5)
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      Math.min(1, clampedDelta * 3.5)
    );

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.12;
    }

    // Subtle camera dolly with scroll
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      5.4 - scrollProgress * 1.1,
      Math.min(1, clampedDelta * 3)
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      1.15 + scrollProgress * 0.55,
      Math.min(1, clampedDelta * 3)
    );
    state.camera.lookAt(0, 0.05, 0);
  });

  return (
    <>
      <Float speed={1.2} rotationIntensity={0.04} floatIntensity={0.14}>
        <group ref={groupRef} position={[0.45, -0.08, 0]} scale={0.92}>
          {/* Sculpted Obsidian Clearcoat Chassis */}
          <mesh geometry={bodyGeometry} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#141418"
              metalness={0.92}
              roughness={0.14}
              clearcoat={1}
              clearcoatRoughness={0.06}
              envMapIntensity={2.4}
            />
          </mesh>

          {/* Architectural Halo Ring */}
          <mesh
            ref={ringRef}
            rotation={[Math.PI / 2.25, 0.18, 0]}
            position={[0, -0.25, 0]}
          >
            <torusGeometry args={[2.75, 0.012, 16, 120]} />
            <meshStandardMaterial
              color="#D4AF6A"
              emissive="#D4AF6A"
              emissiveIntensity={0.7}
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>

          {/* Precision Wheel Discs */}
          {[-1.52, 1.48].map((xPos, idx) => (
            <group key={idx} position={[xPos, -0.36, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.38, 0.38, 1.66, 36]} />
                <meshStandardMaterial
                  color="#0B0B0E"
                  metalness={0.65}
                  roughness={0.45}
                />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.25, 0.25, 1.69, 24]} />
                <meshStandardMaterial
                  color="#D4AF6A"
                  metalness={0.95}
                  roughness={0.18}
                />
              </mesh>
            </group>
          ))}
        </group>
      </Float>

      <ContactShadows
        position={[0.45, -0.82, 0]}
        opacity={0.7}
        scale={10}
        blur={2.2}
        far={2.5}
        frames={1}
        color="#000000"
      />
    </>
  );
};

const Hero3DCanvas: React.FC<StudioSculptureProps> = ({
  pointerRef,
  scrollProgressRef,
  active = true,
}) => {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'demand'}
      camera={{ position: [0.4, 1.15, 5.4], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="w-full h-full pointer-events-none"
    >
      <ambientLight intensity={0.25} />
      <directionalLight position={[5, 6, 4]} intensity={1.8} color="#F7E5C0" />
      <directionalLight position={[-6, 3, -3]} intensity={0.9} color="#8BA4C7" />
      <spotLight
        position={[0, 7, 2]}
        angle={0.42}
        penumbra={0.8}
        intensity={2.4}
        color="#D4AF6A"
      />

      {/* Procedural Studio Linear Lightformers for Authentic Metallic Reflections */}
      <Environment resolution={128}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={3.5}
            color="#FFF2D6"
            scale={[10, 0.45, 1]}
            position={[0, 5, -2]}
          />
          <Lightformer
            form="rect"
            intensity={2.0}
            color="#D4AF6A"
            scale={[7, 0.25, 1]}
            position={[4, 2, 3]}
            rotation={[0, -Math.PI / 4, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#B8CAE0"
            scale={[8, 0.35, 1]}
            position={[-5, 3, 0]}
            rotation={[0, Math.PI / 3, 0]}
          />
        </group>
      </Environment>

      <SpeedformSculpture
        pointerRef={pointerRef}
        scrollProgressRef={scrollProgressRef}
      />
    </Canvas>
  );
};

export default Hero3DCanvas;
