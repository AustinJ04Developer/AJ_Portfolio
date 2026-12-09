import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SpacePathsProps {
  reducedMotion: boolean;
}

interface PathDefinition {
  points: [number, number, number][];
  color: string;
  pulseColor: string;
  speed: number;
}

const SPACE_PATHS: PathDefinition[] = [
  {
    // Main orbital hyperlane weaving between the 4 celestial sectors
    points: [
      [3.8, -1.2, 4.0],
      [1.8, 0.2, -3.5],
      [-2.5, 0.8, -14.5],
      [2.8, -0.7, -29.0],
      [-2.0, -1.4, -44.0],
    ],
    color: '#93C5FD',
    pulseColor: '#E07048',
    speed: 0.14,
  },
  {
    // Secondary upper transit corridor
    points: [
      [-4.2, 2.2, 2.0],
      [-1.0, 1.4, -10.0],
      [3.6, 0.8, -22.0],
      [0.4, -0.6, -38.0],
      [-3.5, -2.2, -50.0],
    ],
    color: '#E07048',
    pulseColor: '#D0E8FF',
    speed: 0.11,
  },
];

function SingleSpacePath({ path, reducedMotion }: { path: PathDefinition; reducedMotion: boolean }) {
  const pulseRef = useRef<THREE.Mesh>(null);

  const { curve, tubeGeo } = useMemo(() => {
    const vectors = path.points.map((p) => new THREE.Vector3(...p));
    const c = new THREE.CatmullRomCurve3(vectors);
    const geo = new THREE.TubeGeometry(c, 96, 0.016, 6, false);
    return { curve: c, tubeGeo: geo };
  }, [path.points]);

  useFrame((state) => {
    if (!pulseRef.current || reducedMotion) return;
    const t = (state.clock.elapsedTime * path.speed) % 1;
    const pos = curve.getPointAt(t);
    pulseRef.current.position.copy(pos);
  });

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshBasicMaterial
          color={path.color}
          transparent
          opacity={0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {!reducedMotion && (
        <mesh ref={pulseRef}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshBasicMaterial
            color={path.pulseColor}
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
    </group>
  );
}

/**
 * Technological 3D Space Paths (curved hyperlane conduits + travelling energy
 * packets + deep-space astrometric coordinate grids).
 */
export function SpacePaths({ reducedMotion }: SpacePathsProps) {
  return (
    <group>
      {SPACE_PATHS.map((path, index) => (
        <SingleSpacePath key={index} path={path} reducedMotion={reducedMotion} />
      ))}

      {/* Subtle 3D Astrometric Horizon Grid */}
      <gridHelper
        args={[90, 36, '#93C5FD', '#1E293B']}
        position={[0, -5.5, -22]}
        rotation={[0.04, 0, 0]}
      />
    </group>
  );
}
