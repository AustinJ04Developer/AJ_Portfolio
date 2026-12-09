import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sphere } from '@react-three/drei';
import * as THREE from 'three';

export interface PlanetSpec {
  id: string;
  position: [number, number, number];
  radius: number;
  tilt: [number, number, number];
  rotationSpeed: number;
  bandFrequency: number;
  fissureMode: number; // 0 = banded gas/ice world, 1 = volcanic/fissure world
  colorDeep: string;
  colorMid: string;
  colorCloud: string;
  colorAccent: string;
  atmosphereColor: string;
  hasRing?: boolean;
  ringInner?: number;
  ringOuter?: number;
  ringColorPrimary?: string;
  ringColorSecondary?: string;
  hasMoon?: boolean;
}

interface ProceduralPlanetProps {
  spec: PlanetSpec;
  reducedMotion: boolean;
  energyLevel: number;
}

const PLANET_VERTEX = `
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

const PLANET_FRAGMENT = `
  uniform float uTime;
  uniform float uEnergy;
  uniform float uBandFreq;
  uniform float uFissureMode;
  uniform vec3 uSunDir;
  uniform vec3 uColorDeep;
  uniform vec3 uColorMid;
  uniform vec3 uColorCloud;
  uniform vec3 uColorAccent;
  uniform vec3 uAtmoColor;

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
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec3(0.4, 0.2, 0.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 p = normalize(vPositionLocal);
    float drift = uTime * 0.035;

    float turb = fbm(p * 3.4 + vec3(drift, 0.0, -drift * 0.6));
    float detail = fbm(p * 7.8 - vec3(drift * 1.3, turb, 0.0));
    float bands = sin(p.y * uBandFreq + turb * 5.2) * 0.5 + 0.5;

    // Banded atmosphere vs. volcanic fissure terrain
    float fissureMask = 1.0 - smoothstep(0.02, 0.14, abs(turb - 0.52));
    vec3 albedo = mix(uColorDeep, uColorMid, mix(bands, detail, uFissureMode * 0.7));
    albedo = mix(albedo, uColorCloud, smoothstep(0.4, 0.8, turb) * 0.68);
    albedo = mix(
      albedo,
      uColorAccent,
      mix(smoothstep(0.62, 0.92, detail * bands), fissureMask, uFissureMode) * (0.6 + uEnergy * 0.3)
    );

    vec3 sun = normalize(uSunDir);
    float ndotl = dot(vNormalWorld, sun);
    float diffuse = smoothstep(-0.18, 0.85, ndotl);

    // Night-side volcanic glow or city/storm luminescence
    float nightEmit = (1.0 - diffuse) * mix(smoothstep(0.7, 0.95, detail) * 0.1, fissureMask * 0.85, uFissureMode);

    float fresnel = pow(1.0 - max(dot(vViewDir, vNormalWorld), 0.0), 3.1);
    vec3 atmosphere = uAtmoColor * fresnel * (0.45 + diffuse * 0.85);

    vec3 finalColor = albedo * (0.08 + diffuse * 0.95) + uColorAccent * nightEmit + atmosphere;
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

const RING_VERTEX = `
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  void main() {
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const RING_FRAGMENT = `
  uniform float uInner;
  uniform float uOuter;
  uniform vec3 uPlanetCenter;
  uniform float uPlanetRadius;
  uniform vec3 uSunDir;
  uniform vec3 uRingPrimary;
  uniform vec3 uRingSecondary;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    float r = length(vLocalPos.xy);
    float t = clamp((r - uInner) / max(0.001, uOuter - uInner), 0.0, 1.0);

    float band1 = sin(t * 46.0) * 0.5 + 0.5;
    float band2 = sin(t * 104.0 + 1.2) * 0.5 + 0.5;
    float cassiniGap = 1.0 - smoothstep(0.0, 0.045, abs(t - 0.62));
    float innerGap = 1.0 - smoothstep(0.0, 0.025, abs(t - 0.28));

    float density = (0.35 + 0.45 * band1 + 0.2 * band2) * (1.0 - cassiniGap * 0.85) * (1.0 - innerGap * 0.65);
    float edgeFade = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.84, 1.0, t));
    float alpha = density * edgeFade * 0.72;

    vec3 toCenter = vWorldPos - uPlanetCenter;
    vec3 sun = normalize(uSunDir);
    float proj = dot(toCenter, sun);
    float perpDist = length(toCenter - sun * proj);
    float inShadow = (proj < 0.0) ? (1.0 - smoothstep(uPlanetRadius * 0.88, uPlanetRadius * 1.05, perpDist)) : 0.0;

    vec3 ringColor = mix(uRingSecondary, uRingPrimary, band1 * 0.7 + band2 * 0.3);
    ringColor *= mix(1.0, 0.18, inShadow);

    gl_FragColor = vec4(ringColor, alpha);
  }
`;

export function ProceduralPlanet({ spec, reducedMotion, energyLevel }: ProceduralPlanetProps) {
  const planetRef = useRef<THREE.Mesh>(null);
  const moonOrbitRef = useRef<THREE.Group>(null);
  const planetShaderRef = useRef<THREE.ShaderMaterial>(null);

  const sunDirection = useMemo(() => new THREE.Vector3(1.2, 0.55, 0.9).normalize(), []);

  const planetUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uEnergy: { value: 0.4 },
      uBandFreq: { value: spec.bandFrequency },
      uFissureMode: { value: spec.fissureMode },
      uSunDir: { value: sunDirection },
      uColorDeep: { value: new THREE.Color(spec.colorDeep) },
      uColorMid: { value: new THREE.Color(spec.colorMid) },
      uColorCloud: { value: new THREE.Color(spec.colorCloud) },
      uColorAccent: { value: new THREE.Color(spec.colorAccent) },
      uAtmoColor: { value: new THREE.Color(spec.atmosphereColor) },
    }),
    [spec, sunDirection]
  );

  const ringUniforms = useMemo(
    () => ({
      uInner: { value: spec.ringInner ?? spec.radius * 1.38 },
      uOuter: { value: spec.ringOuter ?? spec.radius * 2.55 },
      uPlanetCenter: { value: new THREE.Vector3(...spec.position) },
      uPlanetRadius: { value: spec.radius },
      uSunDir: { value: sunDirection },
      uRingPrimary: { value: new THREE.Color(spec.ringColorPrimary ?? '#93C5FD') },
      uRingSecondary: { value: new THREE.Color(spec.ringColorSecondary ?? '#7C3AED') },
    }),
    [spec, sunDirection]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (planetShaderRef.current) {
      if (!reducedMotion) {
        planetShaderRef.current.uniforms.uTime.value += dt;
      }
      planetShaderRef.current.uniforms.uEnergy.value = THREE.MathUtils.lerp(
        planetShaderRef.current.uniforms.uEnergy.value,
        energyLevel / 100,
        0.05
      );
    }

    if (reducedMotion) return;

    if (planetRef.current) {
      planetRef.current.rotation.y += dt * spec.rotationSpeed;
    }
    if (moonOrbitRef.current) {
      moonOrbitRef.current.rotation.y += dt * 0.42;
    }
  });

  const ringInner = spec.ringInner ?? spec.radius * 1.38;
  const ringOuter = spec.ringOuter ?? spec.radius * 2.55;

  return (
    <group position={spec.position}>
      <Float
        speed={reducedMotion ? 0 : 0.75}
        rotationIntensity={reducedMotion ? 0 : 0.05}
        floatIntensity={reducedMotion ? 0 : 0.16}
      >
        <group rotation={spec.tilt}>
          <Sphere ref={planetRef} args={[spec.radius, 56, 56]}>
            <shaderMaterial
              ref={planetShaderRef}
              vertexShader={PLANET_VERTEX}
              fragmentShader={PLANET_FRAGMENT}
              uniforms={planetUniforms}
            />
          </Sphere>

          {/* Outer Atmospheric Rim Halo */}
          <Sphere args={[spec.radius * 1.055, 40, 40]}>
            <meshBasicMaterial
              color={spec.atmosphereColor}
              transparent
              opacity={0.08}
              side={THREE.BackSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </Sphere>

          {/* Optional Planetary Ring */}
          {spec.hasRing && (
            <mesh rotation={[Math.PI / 2.25, 0.12, 0]}>
              <ringGeometry args={[ringInner, ringOuter, 112, 1]} />
              <shaderMaterial
                vertexShader={RING_VERTEX}
                fragmentShader={RING_FRAGMENT}
                uniforms={ringUniforms}
                transparent
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}

          {/* Optional Orbiting Moon */}
          {spec.hasMoon && (
            <group ref={moonOrbitRef} rotation={[0.25, 0, 0.1]}>
              <mesh position={[spec.radius * 1.9, 0.15, 0]}>
                <sphereGeometry args={[spec.radius * 0.19, 24, 24]} />
                <meshStandardMaterial color="#CBD5E1" roughness={0.85} metalness={0.1} />
              </mesh>
            </group>
          )}
        </group>
      </Float>
    </group>
  );
}
