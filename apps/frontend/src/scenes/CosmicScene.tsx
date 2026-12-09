import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useExperienceStore } from '@/store/useExperienceStore';
import { useWebGLSupport } from '@/hooks/useWebGLSupport';
import { CosmicNebula } from './CosmicNebula';
import {
  CrateredAsteroidWorld,
  GasGiantWorld,
  StellarSystem,
  TerranWorld,
} from './CelestialBodies';
import { TwinklingBeacons } from './TwinklingBeacons';
import { ShootingStars } from './ShootingStars';
import { SpacePaths } from './SpacePaths';
import { HolographicBeacons } from './HolographicBeacons';

function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const scrollProgress = useRef(0);
  const { size } = useThree();

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress.current = window.scrollY / maxScroll;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useFrame((state) => {
    const p = scrollProgress.current;
    const isCompact = size.width < 768;

    // Pull camera back slightly on mobile/narrow viewports so planets frame cleanly
    const baseZ = isCompact ? 8.4 : 6.8;
    const flightZ = baseZ - p * 44.0;
    const flightX = Math.sin(p * Math.PI * 2.2) * (isCompact ? 1.1 : 2.3);
    const flightY = Math.cos(p * Math.PI * 2.0) * 0.85 - p * 1.6;

    const lookTargetX = Math.sin((p + 0.14) * Math.PI * 2.2) * (isCompact ? 0.6 : 1.3);
    const lookTargetY = flightY - 0.12;
    const lookTargetZ = flightZ - 11.0;

    if (reducedMotion) {
      state.camera.position.set(flightX, flightY, flightZ);
      state.camera.lookAt(lookTargetX, lookTargetY, lookTargetZ);
      return;
    }

    const targetX = flightX + state.pointer.x * 0.5;
    const targetY = flightY + state.pointer.y * 0.32;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.045);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.045);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, flightZ, 0.06);
    state.camera.lookAt(lookTargetX, lookTargetY, lookTargetZ);
  });

  return null;
}

function ResponsiveCelestialField({ reducedMotion }: { reducedMotion: boolean }) {
  const { size } = useThree();
  const isCompact = size.width < 768;
  const xSpread = isCompact ? 0.68 : 1.0;

  return (
    <>
      {/* 1. Hero Saturnine Gas Giant — framed right on desktop, lower-right on mobile */}
      <GasGiantWorld
        position={[2.55 * xSpread, isCompact ? -1.4 : 0.05, 0]}
        reducedMotion={reducedMotion}
      />

      {/* 2. Terran Oceanic Exoplanet — deep mid-space left */}
      <TerranWorld
        position={[-3.3 * xSpread, 0.6, -15.5]}
        reducedMotion={reducedMotion}
      />

      {/* 3. Luminous Boiling Star & Volcanic Companion — deeper space right */}
      <StellarSystem
        position={[3.4 * xSpread, -0.8, -30.5]}
        reducedMotion={reducedMotion}
      />

      {/* 4. Cratered Rock/Ice World & Asteroid Belt — far horizon left */}
      <CrateredAsteroidWorld
        position={[-2.4 * xSpread, -1.5, -44.5]}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

/**
 * Full-bleed responsive 3D Cosmic Universe behind all sections.
 */
export default function CosmicScene() {
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const energyLevel = useExperienceStore((s) => s.energyLevel);
  const webglSupported = useWebGLSupport();

  if (!webglSupported) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-dvh w-screen overflow-hidden bg-[radial-gradient(circle_at_70%_30%,rgba(34,211,238,0.16),transparent_45%),radial-gradient(circle_at_25%_75%,rgba(109,40,217,0.24),transparent_50%)]"
      />
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-dvh w-screen overflow-hidden">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6.8], fov: 48, near: 0.1, far: 160 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#03050A']} />
        <ambientLight intensity={0.45} />
        <pointLight position={[8, 6, 8]} intensity={2.0} color="#22D3EE" />
        <pointLight position={[-8, -5, -24]} intensity={1.8} color="#A855F7" />

        <CameraRig reducedMotion={reducedMotion} />

        <Suspense fallback={null}>
          <CosmicNebula reducedMotion={reducedMotion} energyLevel={energyLevel} />

          <Stars
            radius={90}
            depth={75}
            count={reducedMotion ? 800 : 2800}
            factor={3.8}
            saturation={0.25}
            fade
            speed={reducedMotion ? 0 : 0.45}
          />

          <TwinklingBeacons reducedMotion={reducedMotion} />
          <ShootingStars reducedMotion={reducedMotion} />
          <SpacePaths reducedMotion={reducedMotion} />
          <HolographicBeacons />

          {!reducedMotion && (
            <Sparkles
              count={110}
              scale={[22, 14, 55]}
              position={[0, -1, -20]}
              size={1.7}
              speed={0.35}
              opacity={0.5}
              color="#22D3EE"
            />
          )}

          <ResponsiveCelestialField reducedMotion={reducedMotion} />
        </Suspense>
      </Canvas>
    </div>
  );
}
