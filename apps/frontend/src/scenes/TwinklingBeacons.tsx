import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface TwinklingBeaconsProps {
  reducedMotion: boolean;
}

const BEACON_VERTEX = `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uReduced;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    float wave = 0.55 + 0.45 * sin(uTime * 2.4 + aPhase) * cos(uTime * 1.1 + aPhase * 0.7);
    vTwinkle = mix(wave, 0.85, uReduced);

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (280.0 / max(1.0, -mvPosition.z)) * (0.75 + 0.45 * vTwinkle);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const BEACON_FRAGMENT = `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // Bright core + soft halo + subtle 4-point diffraction flare
    float core = exp(-d * 11.0);
    float halo = exp(-d * 4.2) * 0.55;
    float crossFlare = exp(-abs(uv.x) * 28.0) * exp(-abs(uv.y) * 5.0)
                     + exp(-abs(uv.y) * 28.0) * exp(-abs(uv.x) * 5.0);

    float intensity = (core + halo + crossFlare * 0.45) * vTwinkle;
    gl_FragColor = vec4(vColor * intensity * 1.5, clamp(intensity, 0.0, 1.0));
  }
`;

/**
 * Distant twinkling bright planets and celestial beacons scattered across deep space.
 */
export function TwinklingBeacons({ reducedMotion }: TwinklingBeaconsProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { positions, sizes, phases, colors } = useMemo(() => {
    const count = 95;
    const pos = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    const ph = new Float32Array(count);
    const col = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#E0F2FE'), // bright ice white-blue
      new THREE.Color('#22D3EE'), // electric cyan
      new THREE.Color('#C084FC'), // violet beacon
      new THREE.Color('#FDE68A'), // distant amber star/planet
      new THREE.Color('#F472B6'), // magenta dwarf
    ];

    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution
      const seed = (n: number) => {
        const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
        return x - Math.floor(x);
      };

      pos[i * 3] = (seed(1) - 0.5) * 44;
      pos[i * 3 + 1] = (seed(2) - 0.5) * 26;
      pos[i * 3 + 2] = -6 - seed(3) * 48;

      sz[i] = 1.6 + seed(4) * 3.4;
      ph[i] = seed(5) * Math.PI * 2;

      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    return { positions: pos, sizes: sz, phases: ph, colors: col };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReduced: { value: reducedMotion ? 1.0 : 0.0 },
    }),
    [reducedMotion]
  );

  useFrame((_, delta) => {
    if (!materialRef.current) return;
    materialRef.current.uniforms.uReduced.value = reducedMotion ? 1.0 : 0.0;
    if (!reducedMotion) {
      materialRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={BEACON_VERTEX}
        fragmentShader={BEACON_FRAGMENT}
        uniforms={uniforms}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
