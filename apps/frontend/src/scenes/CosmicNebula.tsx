import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface CosmicNebulaProps {
  reducedMotion: boolean;
  energyLevel: number;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Render directly in clip space so the nebula always fills 100% of every viewport
    gl_Position = vec4(position.xy * 2.0, 0.9999, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uEnergy;
  uniform float uAspect;
  uniform vec2 uMouse;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv - 0.5;
    uv.x *= uAspect;
    uv += uMouse * 0.04;

    float t = uTime * 0.08;
    float dist = length(uv);
    float angle = atan(uv.y, uv.x);

    vec2 swirlUv = uv + 0.16 * vec2(cos(angle + dist * 1.8 - t), sin(angle + dist * 1.8 - t));
    float n1 = fbm(swirlUv * 2.1 + vec2(t, -t * 0.6));
    float n2 = fbm(swirlUv * 3.8 - vec2(t * 0.7, t * 0.4) + n1 * 0.8);

    vec3 deepVoid = vec3(0.027, 0.031, 0.051);
    vec3 slateIndigo = vec3(0.059, 0.090, 0.165);
    vec3 iceBlue = vec3(0.576, 0.773, 0.992);
    vec3 terracotta = vec3(0.878, 0.439, 0.282);
    vec3 warmGold = vec3(0.941, 0.565, 0.416);

    vec3 col = mix(deepVoid, slateIndigo, smoothstep(0.16, 0.72, n1));
    col = mix(col, terracotta * 0.42, smoothstep(0.42, 0.88, n2) * 0.45);
    col += iceBlue * smoothstep(0.56, 0.96, n1 * n2 * 1.45) * (0.18 + uEnergy * 0.22);
    col += warmGold * smoothstep(0.68, 0.98, n2) * 0.14;

    // Soft radial falloff without ever clipping to a rectangle
    float vignette = smoothstep(1.85, 0.15, dist);
    col = mix(deepVoid, col, vignette);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Full-viewport screen-space GLSL FBM Cosmic Nebula backdrop.
 * Always fills 100% of any desktop, tablet, or mobile screen with zero edge clipping.
 */
export function CosmicNebula({ reducedMotion, energyLevel }: CosmicNebulaProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { size } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uEnergy: { value: 0.4 },
      uAspect: { value: 16 / 9 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useFrame((state, delta) => {
    if (!materialRef.current) return;
    if (!reducedMotion) {
      materialRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    }
    materialRef.current.uniforms.uAspect.value = size.width / Math.max(1, size.height);
    materialRef.current.uniforms.uEnergy.value = THREE.MathUtils.lerp(
      materialRef.current.uniforms.uEnergy.value,
      energyLevel / 100,
      0.06
    );
    materialRef.current.uniforms.uMouse.value.lerp(state.pointer, 0.04);
  });

  return (
    <mesh frustumCulled={false} renderOrder={-10}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}
