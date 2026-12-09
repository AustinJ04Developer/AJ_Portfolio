import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Sphere } from '@react-three/drei';
import * as THREE from 'three';

interface EnergyCoreProps {
  energyLevel: number;
  reducedMotion: boolean;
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
  uniform vec3 uSunDir;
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
    float drift = uTime * 0.04;

    // Planetary latitudinal cloud bands + turbulent storms
    float turbulence = fbm(p * 3.4 + vec3(drift, 0.0, -drift * 0.6));
    float bands = sin(p.y * 12.0 + turbulence * 5.2) * 0.5 + 0.5;
    float fineDetail = fbm(p * 7.5 - vec3(drift * 1.4, turbulence, 0.0));

    vec3 deepOcean = vec3(0.035, 0.065, 0.18);
    vec3 sapphire = vec3(0.08, 0.22, 0.48);
    vec3 violetCloud = vec3(0.32, 0.17, 0.62);
    vec3 cyanStorm = vec3(0.16, 0.76, 0.92);

    vec3 albedo = mix(deepOcean, sapphire, bands);
    albedo = mix(albedo, violetCloud, smoothstep(0.42, 0.78, turbulence) * 0.7);
    albedo = mix(albedo, cyanStorm, smoothstep(0.62, 0.92, fineDetail * bands) * (0.55 + uEnergy * 0.35));

    // Realistic day/night terminator lighting
    vec3 sun = normalize(uSunDir);
    float ndotl = dot(vNormalWorld, sun);
    float diffuse = smoothstep(-0.18, 0.85, ndotl);
    float nightGlow = (1.0 - diffuse) * smoothstep(0.68, 0.95, fineDetail) * 0.12;

    // Atmospheric Rayleigh rim scattering
    float fresnel = pow(1.0 - max(dot(vViewDir, vNormalWorld), 0.0), 3.2);
    vec3 atmosphere = mix(vec3(0.14, 0.72, 0.95), vec3(0.55, 0.35, 0.96), 0.35) * fresnel * (0.45 + diffuse * 0.85);

    vec3 finalColor = albedo * (0.08 + diffuse * 0.95) + vec3(0.1, 0.65, 0.85) * nightGlow + atmosphere;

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
  uniform float uTime;
  uniform float uEnergy;
  uniform vec3 uPlanetCenter;
  uniform float uPlanetRadius;
  uniform vec3 uSunDir;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    float r = length(vLocalPos.xy);
    // Normalized radius across [1.62 .. 3.05]
    float t = clamp((r - 1.62) / (3.05 - 1.62), 0.0, 1.0);

    // Concentric dust/ice bands + Cassini-style division
    float band1 = sin(t * 48.0) * 0.5 + 0.5;
    float band2 = sin(t * 110.0 + 1.4) * 0.5 + 0.5;
    float cassiniGap = 1.0 - smoothstep(0.0, 0.045, abs(t - 0.62));
    float innerGap = 1.0 - smoothstep(0.0, 0.025, abs(t - 0.28));

    float density = (0.35 + 0.45 * band1 + 0.2 * band2) * (1.0 - cassiniGap * 0.85) * (1.0 - innerGap * 0.65);

    // Soft inner and outer edges
    float edgeFade = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.84, 1.0, t));
    float alpha = density * edgeFade * 0.72;

    // Subtle planet shadow cast onto the night side of the ring
    vec3 toCenter = vWorldPos - uPlanetCenter;
    vec3 sun = normalize(uSunDir);
    float proj = dot(toCenter, sun);
    float perpDist = length(toCenter - sun * proj);
    float inShadow = (proj < 0.0) ? (1.0 - smoothstep(uPlanetRadius * 0.88, uPlanetRadius * 1.05, perpDist)) : 0.0;

    vec3 iceCol = vec3(0.72, 0.88, 0.98);
    vec3 cyanDust = vec3(0.18, 0.78, 0.94);
    vec3 violetDust = vec3(0.55, 0.36, 0.88);

    vec3 ringColor = mix(violetDust, iceCol, band1);
    ringColor = mix(ringColor, cyanDust, (0.35 + uEnergy * 0.3) * band2);
    ringColor *= mix(1.0, 0.18, inShadow);

    gl_FragColor = vec4(ringColor, alpha);
  }
`;

/**
 * Procedural 3D Exoplanet & Planetary Ring System.
 * Replaces the generic geometric core with realistic atmospheric bands,
 * day/night terminator lighting, Rayleigh rim scatter, and concentric ice/dust rings.
 */
export function EnergyCore({ energyLevel, reducedMotion }: EnergyCoreProps) {
  const planetGroupRef = useRef<THREE.Group>(null);
  const planetMeshRef = useRef<THREE.Mesh>(null);
  const planetShaderRef = useRef<THREE.ShaderMaterial>(null);
  const ringShaderRef = useRef<THREE.ShaderMaterial>(null);

  const sunDirection = useMemo(() => new THREE.Vector3(1.2, 0.55, 0.9).normalize(), []);
  const planetCenter = useMemo(() => new THREE.Vector3(2.1, 0.05, 0), []);

  const planetUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uEnergy: { value: 0.4 },
      uSunDir: { value: sunDirection },
    }),
    [sunDirection]
  );

  const ringUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uEnergy: { value: 0.4 },
      uPlanetCenter: { value: planetCenter },
      uPlanetRadius: { value: 1.18 },
      uSunDir: { value: sunDirection },
    }),
    [planetCenter, sunDirection]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (planetShaderRef.current) {
      if (!reducedMotion) {
        planetShaderRef.current.uniforms.uTime.value += dt;
      }
      planetShaderRef.current.uniforms.uEnergy.value = THREE.MathUtils.lerp(
        planetShaderRef.current.uniforms.uEnergy.value,
        energyLevel / 100,
        0.06
      );
    }

    if (ringShaderRef.current) {
      if (!reducedMotion) {
        ringShaderRef.current.uniforms.uTime.value += dt;
      }
      ringShaderRef.current.uniforms.uEnergy.value = THREE.MathUtils.lerp(
        ringShaderRef.current.uniforms.uEnergy.value,
        energyLevel / 100,
        0.06
      );
    }

    if (reducedMotion) return;

    if (planetMeshRef.current) {
      planetMeshRef.current.rotation.y += dt * 0.09;
    }

    if (planetGroupRef.current) {
      planetGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        planetGroupRef.current.rotation.y,
        state.pointer.x * 0.16,
        0.04
      );
      planetGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        planetGroupRef.current.rotation.x,
        -state.pointer.y * 0.12 + 0.14,
        0.04
      );
    }
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 0.85}
      rotationIntensity={reducedMotion ? 0 : 0.06}
      floatIntensity={reducedMotion ? 0 : 0.22}
    >
      <group ref={planetGroupRef} rotation={[0.14, 0, -0.22]}>
        {/* Procedural Exoplanet */}
        <Sphere ref={planetMeshRef} args={[1.18, 64, 64]}>
          <shaderMaterial
            ref={planetShaderRef}
            vertexShader={PLANET_VERTEX}
            fragmentShader={PLANET_FRAGMENT}
            uniforms={planetUniforms}
          />
        </Sphere>

        {/* Subtle Translucent Outer Atmospheric Halo */}
        <Sphere args={[1.24, 48, 48]}>
          <meshBasicMaterial
            color="#22D3EE"
            transparent
            opacity={0.07}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </Sphere>

        {/* Realistic Concentric Planetary Ring System */}
        <mesh rotation={[Math.PI / 2.25, 0.12, 0]}>
          <ringGeometry args={[1.62, 3.05, 128, 1]} />
          <shaderMaterial
            ref={ringShaderRef}
            vertexShader={RING_VERTEX}
            fragmentShader={RING_FRAGMENT}
            uniforms={ringUniforms}
            transparent
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
    </Float>
  );
}
