import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Torus } from '@react-three/drei';
import * as THREE from 'three';

export type MoonArchetype = 'captured-asteroid' | 'cratered-lunar' | 'cryo-ice' | 'volcanic-io';

interface RealisticMoonProps {
  archetype: MoonArchetype;
  position: [number, number, number];
  radius: number;
  tumbleSpeed?: [number, number, number];
  reducedMotion: boolean;
}

const MOON_VERTEX = `
  varying vec3 vNormalWorld;
  varying vec3 vPositionLocal;
  varying vec3 vViewDir;

  void main() {
    vPositionLocal = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const MOON_FRAGMENT = `
  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uColorBase;
  uniform vec3 uColorHighlight;
  uniform vec3 uColorGlow;
  uniform float uGlowStrength;
  varying vec3 vNormalWorld;
  varying vec3 vPositionLocal;
  varying vec3 vViewDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash(i + vec3(0, 0, 0)), hash(i + vec3(1, 0, 0)), f.x),
        mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
        mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.1 + vec3(0.3, 0.7, 0.2);
      a *= 0.5;
    }
    return v;
  }

  float circuitGrid(vec3 p, float time) {
    float lat = abs(fract(p.y * 5.0) - 0.5);
    float lon = abs(fract(atan(p.z, p.x) * 3.18) - 0.5);
    float line = max(1.0 - smoothstep(0.0, 0.04, lat), 1.0 - smoothstep(0.0, 0.04, lon));
    float pulse = 0.5 + 0.5 * sin(p.x * 8.0 + time * 2.4);
    return line * pulse;
  }

  void main() {
    vec3 p = normalize(vPositionLocal);
    float terrain = fbm(p * 5.5);
    float craters = abs(sin(fbm(p * 12.0) * 9.0));
    float circuit = circuitGrid(p, uTime);

    vec3 albedo = mix(uColorBase, uColorHighlight, smoothstep(0.25, 0.78, terrain * 0.7 + craters * 0.3));
    float ndotl = dot(vNormalWorld, normalize(uSunDir));
    float diffuse = smoothstep(-0.14, 0.85, ndotl);

    float fresnel = pow(1.0 - max(dot(vViewDir, vNormalWorld), 0.0), 3.4);
    vec3 rim = uColorHighlight * fresnel * 0.28;
    vec3 techVeins = uColorGlow * circuit * (0.45 + uGlowStrength * 0.55);

    vec3 color = albedo * (0.1 + diffuse * 0.94) + rim + techVeins;
    gl_FragColor = vec4(color, 1.0);
  }
`;

function pseudoNoise3D(x: number, y: number, z: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Software-field technological moon: sculpted celestial core fused with
 * digital circuit veins, rotating wireframe lattice, and satellite hardware.
 */
export function RealisticMoon({
  archetype,
  position,
  radius,
  tumbleSpeed = [0.06, 0.25, 0.04],
  reducedMotion,
}: RealisticMoonProps) {
  const groupRef = useRef<THREE.Group>(null);
  const cageRef = useRef<THREE.Mesh>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(radius, 4);
    const posAttr = geo.attributes.position;
    const v = new THREE.Vector3();

    for (let i = 0; i < posAttr.count; i++) {
      v.fromBufferAttribute(posAttr, i);
      const dir = v.clone().normalize();

      let scaleX = 1;
      let scaleY = 1;
      let scaleZ = 1;
      let disp = 1;

      if (archetype === 'captured-asteroid') {
        scaleX = 1.38;
        scaleY = 0.82;
        scaleZ = 0.94;
        const n = Math.sin(dir.x * 4.2 + dir.y * 3.1) * Math.cos(dir.z * 3.7);
        const basin = Math.max(0, 1 - dir.distanceTo(new THREE.Vector3(0.7, 0.3, 0.6)) * 1.8);
        disp = 1 + n * 0.14 - basin * 0.22;
      } else if (archetype === 'cratered-lunar') {
        scaleX = 1.06;
        scaleY = 0.96;
        scaleZ = 1.02;
        const crater1 = Math.max(0, 1 - dir.distanceTo(new THREE.Vector3(-0.5, 0.6, 0.6)) * 2.4);
        const crater2 = Math.max(0, 1 - dir.distanceTo(new THREE.Vector3(0.6, -0.4, -0.6)) * 2.8);
        const rough = (pseudoNoise3D(dir.x * 3, dir.y * 3, dir.z * 3) - 0.5) * 0.06;
        disp = 1 - crater1 * 0.12 - crater2 * 0.1 + rough;
      } else if (archetype === 'cryo-ice') {
        scaleX = 1.08;
        scaleY = 0.91;
        scaleZ = 1.08;
        const ridge = Math.abs(Math.sin(dir.y * 9.0 + dir.x * 4.0)) * 0.05;
        disp = 1 + ridge;
      } else {
        scaleX = 1.14;
        scaleY = 0.95;
        scaleZ = 0.98;
        const bulge = Math.sin(dir.x * 5.0) * Math.cos(dir.y * 4.5) * 0.09;
        disp = 1 + bulge;
      }

      v.set(v.x * scaleX * disp, v.y * scaleY * disp, v.z * scaleZ * disp);
      posAttr.setXYZ(i, v.x, v.y, v.z);
    }

    geo.computeVertexNormals();
    return geo;
  }, [archetype, radius]);

  const uniforms = useMemo(() => {
    const palette = {
      'captured-asteroid': {
        base: '#1E293B',
        highlight: '#93C5FD',
        glow: '#E07048',
        glowStrength: 0.65,
      },
      'cratered-lunar': {
        base: '#27303F',
        highlight: '#CBD5E1',
        glow: '#93C5FD',
        glowStrength: 0.7,
      },
      'cryo-ice': {
        base: '#162844',
        highlight: '#D0E8FF',
        glow: '#93C5FD',
        glowStrength: 0.85,
      },
      'volcanic-io': {
        base: '#2B1610',
        highlight: '#F0906A',
        glow: '#E07048',
        glowStrength: 0.95,
      },
    }[archetype];

    return {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(1.1, 0.5, 0.9).normalize() },
      uColorBase: { value: new THREE.Color(palette.base) },
      uColorHighlight: { value: new THREE.Color(palette.highlight) },
      uColorGlow: { value: new THREE.Color(palette.glow) },
      uGlowStrength: { value: palette.glowStrength },
    };
  }, [archetype]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (shaderRef.current && !reducedMotion) {
      shaderRef.current.uniforms.uTime.value += dt;
    }
    if (reducedMotion) return;

    if (groupRef.current) {
      groupRef.current.rotation.x += dt * tumbleSpeed[0];
      groupRef.current.rotation.y += dt * tumbleSpeed[1];
      groupRef.current.rotation.z += dt * tumbleSpeed[2];
    }
    if (cageRef.current) {
      cageRef.current.rotation.y -= dt * 0.35;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Sculpted Tech-Fused Moon Core */}
      <mesh geometry={geometry}>
        <shaderMaterial
          ref={shaderRef}
          vertexShader={MOON_VERTEX}
          fragmentShader={MOON_FRAGMENT}
          uniforms={uniforms}
        />
      </mesh>

      {/* Outer Wireframe Telemetry Cage */}
      <mesh ref={cageRef}>
        <icosahedronGeometry args={[radius * 1.45, 0]} />
        <meshBasicMaterial color="#93C5FD" wireframe transparent opacity={0.35} />
      </mesh>

      {/* Software-Field Hardware Attachments */}
      {archetype === 'cryo-ice' && (
        <group>
          {/* Compute Solar Array Wings */}
          <mesh position={[radius * 2.1, 0, 0]}>
            <boxGeometry args={[radius * 1.3, radius * 0.08, radius * 0.55]} />
            <meshBasicMaterial color="#93C5FD" wireframe transparent opacity={0.65} />
          </mesh>
          <mesh position={[-radius * 2.1, 0, 0]}>
            <boxGeometry args={[radius * 1.3, radius * 0.08, radius * 0.55]} />
            <meshBasicMaterial color="#93C5FD" wireframe transparent opacity={0.65} />
          </mesh>
        </group>
      )}

      {archetype === 'cratered-lunar' && (
        <group>
          <Torus args={[radius * 1.75, radius * 0.04, 6, 36]} rotation={[Math.PI / 2, 0.3, 0]}>
            <meshBasicMaterial color="#E07048" transparent opacity={0.75} />
          </Torus>
        </group>
      )}

      {archetype === 'captured-asteroid' && (
        <mesh position={[0, radius * 1.8, 0]}>
          <boxGeometry args={[radius * 0.45, radius * 0.45, radius * 0.45]} />
          <meshBasicMaterial color="#E07048" wireframe />
        </mesh>
      )}

      {archetype === 'volcanic-io' && (
        <Torus args={[radius * 1.7, radius * 0.05, 6, 36]} rotation={[0.8, 0.5, 0]}>
          <meshBasicMaterial color="#F0906A" transparent opacity={0.8} />
        </Torus>
      )}
    </group>
  );
}
