import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ShootingStarsProps {
  reducedMotion: boolean;
}

interface MeteorConfig {
  startPos: [number, number, number];
  direction: [number, number, number];
  speed: number;
  cycleSeconds: number;
  offsetSeconds: number;
  color: string;
}

const METEORS: MeteorConfig[] = [
  {
    startPos: [-12, 7, -8],
    direction: [1.0, -0.45, -0.35],
    speed: 22,
    cycleSeconds: 6.5,
    offsetSeconds: 0.8,
    color: '#67E8F9',
  },
  {
    startPos: [14, -5, -15],
    direction: [-1.0, 0.52, -0.3],
    speed: 25,
    cycleSeconds: 7.8,
    offsetSeconds: 2.9,
    color: '#E879F9',
  },
  {
    startPos: [-8, -6, -24],
    direction: [0.85, 0.65, 0.45],
    speed: 23,
    cycleSeconds: 6.9,
    offsetSeconds: 4.5,
    color: '#FDE68A',
  },
  {
    startPos: [10, 8, -30],
    direction: [-0.75, -0.6, 0.55],
    speed: 27,
    cycleSeconds: 8.6,
    offsetSeconds: 1.7,
    color: '#34D399',
  },
];

function SingleShootingStar({ config }: { config: MeteorConfig }) {
  const groupRef = useRef<THREE.Group>(null);
  const headMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const tailMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const dirVec = useMemo(() => new THREE.Vector3(...config.direction).normalize(), [config.direction]);
  const quaternion = useMemo(() => {
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirVec);
    return q;
  }, [dirVec]);

  useFrame((state) => {
    if (!groupRef.current || !headMatRef.current || !tailMatRef.current) return;

    const elapsed = (state.clock.elapsedTime + config.offsetSeconds) % config.cycleSeconds;
    const activeDuration = 1.15;

    if (elapsed > activeDuration) {
      groupRef.current.visible = false;
      return;
    }

    groupRef.current.visible = true;
    const progress = elapsed / activeDuration;
    const travel = elapsed * config.speed;

    groupRef.current.position.set(
      config.startPos[0] + dirVec.x * travel,
      config.startPos[1] + dirVec.y * travel,
      config.startPos[2] + dirVec.z * travel
    );

    const fade = Math.sin(progress * Math.PI);
    headMatRef.current.opacity = fade;
    tailMatRef.current.opacity = fade * 0.72;
  });

  return (
    <group ref={groupRef} quaternion={quaternion}>
      {/* Bright meteor head */}
      <mesh>
        <sphereGeometry args={[0.055, 10, 10]} />
        <meshBasicMaterial
          ref={headMatRef}
          color="#FFFFFF"
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Tapered luminous tail trailing behind (+Y is forward, so tail sits at -Y) */}
      <mesh position={[0, -1.35, 0]}>
        <coneGeometry args={[0.045, 2.7, 8]} />
        <meshBasicMaterial
          ref={tailMatRef}
          color={config.color}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/**
 * Periodic space-travelling shooting stars across multiple cosmic depths.
 */
export function ShootingStars({ reducedMotion }: ShootingStarsProps) {
  if (reducedMotion) return null;

  return (
    <group>
      {METEORS.map((meteor, index) => (
        <SingleShootingStar key={index} config={meteor} />
      ))}
    </group>
  );
}
