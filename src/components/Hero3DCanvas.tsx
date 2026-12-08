import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

interface StudioSculptureProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
  lastInteractionRef: React.MutableRefObject<number>;
  wakeRenderRef: React.MutableRefObject<(() => void) | null>;
  viewMode: 'studio' | '3d';
  active?: boolean;
}

/**
 * Event-driven adaptive frame pacer for frameloop="demand":
 * - Zero setInterval polling when idle or tab-hidden
 * - Full 60fps during pointer/scroll interaction via wakeRenderRef
 * - Throttled ~20fps gentle drift in 3D Wind-Tunnel mode for 25s, then sleeps
 * - Pauses immediately when tab is hidden or hero is off-screen
 */
const AdaptiveRenderController: React.FC<{
  active: boolean;
  hidden: boolean;
  viewMode: 'studio' | '3d';
  lastInteractionRef: React.MutableRefObject<number>;
  wakeRenderRef: React.MutableRefObject<(() => void) | null>;
}> = ({ active, hidden, viewMode, lastInteractionRef, wakeRenderRef }) => {
  const invalidate = useThree((s) => s.invalidate);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const stopLoop = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    if (!active || hidden) {
      wakeRenderRef.current = null;
      stopLoop();
      return;
    }

    let lastIdleTick = 0;
    const loop = (now: number) => {
      const sinceInteraction = performance.now() - lastInteractionRef.current;

      if (sinceInteraction < 1600) {
        invalidate();
        rafRef.current = requestAnimationFrame(loop);
      } else if (viewMode === '3d' && sinceInteraction < 20000) {
        if (now - lastIdleTick >= 50) {
          lastIdleTick = now;
          invalidate();
        }
        rafRef.current = requestAnimationFrame(loop);
      } else {
        rafRef.current = null;
      }
    };

    const startOrWake = () => {
      invalidate();
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(loop);
      }
    };

    wakeRenderRef.current = startOrWake;
    startOrWake();

    return () => {
      wakeRenderRef.current = null;
      stopLoop();
    };
  }, [active, hidden, viewMode, invalidate, lastInteractionRef, wakeRenderRef]);

  return null;
};

const SpeedformSculpture: React.FC<{
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
  lowPower: boolean;
}> = ({ pointerRef, scrollProgressRef, lowPower }) => {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const {
    bodyGeometry,
    torusGeo,
    tireGeo,
    rimGeo,
    chassisMat,
    ringMat,
    tireMat,
    rimMat,
  } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.5, -0.22);
    shape.bezierCurveTo(-2.45, 0.08, -2.05, 0.25, -1.35, 0.34);
    shape.bezierCurveTo(-0.75, 0.65, -0.1, 0.78, 0.75, 0.68);
    shape.bezierCurveTo(1.5, 0.56, 2.15, 0.32, 2.48, 0.1);
    shape.bezierCurveTo(2.58, -0.02, 2.52, -0.22, 2.32, -0.24);
    shape.lineTo(-2.5, -0.22);

    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      steps: 1,
      depth: 1.35,
      bevelEnabled: true,
      bevelThickness: 0.22,
      bevelSize: 0.16,
      bevelSegments: lowPower ? 5 : 8,
      curveSegments: lowPower ? 18 : 24,
    };

    const body = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    body.center();

    const torus = new THREE.TorusGeometry(2.75, 0.012, 12, lowPower ? 56 : 84);
    const tire = new THREE.CylinderGeometry(0.38, 0.38, 1.66, lowPower ? 20 : 28);
    const rim = new THREE.CylinderGeometry(0.25, 0.25, 1.69, lowPower ? 16 : 22);

    const cMat = lowPower
      ? new THREE.MeshStandardMaterial({
          color: '#141418',
          metalness: 0.9,
          roughness: 0.16,
          envMapIntensity: 2.2,
        })
      : new THREE.MeshPhysicalMaterial({
          color: '#141418',
          metalness: 0.92,
          roughness: 0.14,
          clearcoat: 1,
          clearcoatRoughness: 0.06,
          envMapIntensity: 2.4,
        });

    const rMat = new THREE.MeshStandardMaterial({
      color: '#D4AF6A',
      emissive: '#D4AF6A',
      emissiveIntensity: 0.7,
      metalness: 0.9,
      roughness: 0.2,
    });

    const tMat = new THREE.MeshStandardMaterial({
      color: '#0B0B0E',
      metalness: 0.65,
      roughness: 0.45,
    });

    const rmMat = new THREE.MeshStandardMaterial({
      color: '#D4AF6A',
      metalness: 0.95,
      roughness: 0.18,
    });

    return {
      bodyGeometry: body,
      torusGeo: torus,
      tireGeo: tire,
      rimGeo: rim,
      chassisMat: cMat,
      ringMat: rMat,
      tireMat: tMat,
      rimMat: rmMat,
    };
  }, [lowPower]);

  useEffect(() => {
    return () => {
      bodyGeometry.dispose();
      torusGeo.dispose();
      tireGeo.dispose();
      rimGeo.dispose();
      chassisMat.dispose();
      ringMat.dispose();
      tireMat.dispose();
      rimMat.dispose();
    };
  }, [
    bodyGeometry,
    torusGeo,
    tireGeo,
    rimGeo,
    chassisMat,
    ringMat,
    tireMat,
    rimMat,
  ]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    const pointerX = pointerRef.current.x;
    const pointerY = pointerRef.current.y;
    const scrollProgress = scrollProgressRef.current;
    const clampedDelta = Math.min(0.08, delta);

    const targetRotY =
      -0.52 + pointerX * 0.35 + scrollProgress * 1.15 + Math.sin(t * 0.28) * 0.08;
    const targetRotX = 0.08 + pointerY * 0.12 - scrollProgress * 0.18;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      Math.min(1, clampedDelta * 4)
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      Math.min(1, clampedDelta * 4)
    );

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.12;
    }

    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      5.4 - scrollProgress * 1.1,
      Math.min(1, clampedDelta * 3.5)
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      1.15 + scrollProgress * 0.55,
      Math.min(1, clampedDelta * 3.5)
    );
    state.camera.lookAt(0, 0.05, 0);
  });

  return (
    <>
      <Float speed={1.2} rotationIntensity={0.04} floatIntensity={0.14}>
        <group ref={groupRef} position={[0.45, -0.08, 0]} scale={0.92}>
          <mesh geometry={bodyGeometry} material={chassisMat} />

          <mesh
            ref={ringRef}
            geometry={torusGeo}
            material={ringMat}
            rotation={[Math.PI / 2.25, 0.18, 0]}
            position={[0, -0.25, 0]}
          />

          {[-1.52, 1.48].map((xPos, idx) => (
            <group key={idx} position={[xPos, -0.36, 0]}>
              <mesh
                geometry={tireGeo}
                material={tireMat}
                rotation={[Math.PI / 2, 0, 0]}
              />
              <mesh
                geometry={rimGeo}
                material={rimMat}
                rotation={[Math.PI / 2, 0, 0]}
              />
            </group>
          ))}
        </group>
      </Float>

      {!lowPower && (
        <ContactShadows
          position={[0.45, -0.82, 0]}
          opacity={0.7}
          scale={10}
          blur={2.2}
          far={2.5}
          frames={1}
          resolution={256}
          color="#000000"
        />
      )}
    </>
  );
};

const Hero3DCanvas: React.FC<StudioSculptureProps> = ({
  pointerRef,
  scrollProgressRef,
  lastInteractionRef,
  wakeRenderRef,
  viewMode,
  active = true,
}) => {
  const [hidden, setHidden] = useState(
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [lowPower, setLowPower] = useState<boolean>(() =>
    typeof navigator !== 'undefined' && (navigator.hardwareConcurrency || 4) <= 4
  );

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return (
    <Canvas
      dpr={lowPower ? [1, 1] : [1, 1.5]}
      frameloop={active && !hidden ? 'demand' : 'never'}
      camera={{ position: [0.4, 1.15, 5.4], fov: 36 }}
      gl={{
        antialias: !lowPower,
        alpha: true,
        powerPreference: 'high-performance',
        stencil: false,
        depth: true,
      }}
      onCreated={({ gl }) => {
        // Inspect existing single WebGL context without creating a second probe context
        try {
          const ctx = gl.getContext();
          const dbg = ctx.getExtension('WEBGL_debug_renderer_info');
          if (dbg) {
            const renderer = String(
              ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || ''
            );
            if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) {
              setLowPower(true);
            }
          }
        } catch {
          // ignore
        }
      }}
      className="w-full h-full pointer-events-none"
    >
      <AdaptiveRenderController
        active={active}
        hidden={hidden}
        viewMode={viewMode}
        lastInteractionRef={lastInteractionRef}
        wakeRenderRef={wakeRenderRef}
      />

      <ambientLight intensity={lowPower ? 0.55 : 0.25} />
      <hemisphereLight
        args={['#FFF2D6', '#0B1528', lowPower ? 0.85 : 0.2]}
      />
      <directionalLight position={[5, 6, 4]} intensity={1.8} color="#F7E5C0" />
      <directionalLight position={[-6, 3, -3]} intensity={0.9} color="#8BA4C7" />
      <spotLight
        position={[0, 7, 2]}
        angle={0.42}
        penumbra={0.8}
        intensity={2.4}
        color="#D4AF6A"
      />

      {!lowPower && (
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
      )}

      <SpeedformSculpture
        pointerRef={pointerRef}
        scrollProgressRef={scrollProgressRef}
        lowPower={lowPower}
      />
    </Canvas>
  );
};

export default Hero3DCanvas;
