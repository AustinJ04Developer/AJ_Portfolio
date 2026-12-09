import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Torus } from '@react-three/drei';
import * as THREE from 'three';
import { RealisticMoon } from './RealisticMoon';

const COMMON_VERTEX = `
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

const NOISE_GLSL = `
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
      p = p * 2.04 + vec3(0.4, 0.2, 0.7);
      a *= 0.5;
    }
    return v;
  }

  // Subtle technological circuit / meridian grid overlay
  float techGrid(vec3 p, float time) {
    float lat = abs(fract(p.y * 6.0) - 0.5);
    float lon = abs(fract(atan(p.z, p.x) * 3.82) - 0.5);
    float lineLat = 1.0 - smoothstep(0.0, 0.03, lat);
    float lineLon = 1.0 - smoothstep(0.0, 0.03, lon);
    float pulse = 0.5 + 0.5 * sin(p.y * 8.0 - time * 2.2);
    return max(lineLat, lineLon) * pulse;
  }
`;

/* ============================================================================
 * 1. TECH-FUSION SATURNINE GAS GIANT (Orbital Telemetry Ring + Cassini Rings)
 * ============================================================================ */
const GAS_GIANT_FRAGMENT = `
  ${NOISE_GLSL}
  uniform float uTime;
  uniform vec3 uSunDir;
  varying vec3 vNormalWorld;
  varying vec3 vPositionLocal;
  varying vec3 vViewDir;

  void main() {
    vec3 p = normalize(vPositionLocal);
    float t = uTime * 0.04;
    float turb = fbm(p * 3.8 + vec3(t, 0.0, -t * 0.5));
    float bands = sin(p.y * 16.0 + turb * 4.5) * 0.5 + 0.5;

    float stormDist = length(p - normalize(vec3(0.55, -0.22, 0.78)));
    float storm = smoothstep(0.32, 0.04, stormDist);

    vec3 deepBand = vec3(0.05, 0.09, 0.22);
    vec3 midBand = vec3(0.14, 0.28, 0.52);
    vec3 iceBand = vec3(0.58, 0.78, 0.98);
    vec3 coralStorm = vec3(0.88, 0.44, 0.28);

    vec3 albedo = mix(deepBand, midBand, bands);
    albedo = mix(albedo, iceBand, smoothstep(0.65, 0.95, bands) * 0.5);
    albedo = mix(albedo, coralStorm, storm * 0.85);

    float ndotl = dot(vNormalWorld, normalize(uSunDir));
    float diffuse = smoothstep(-0.15, 0.85, ndotl);
    float fresnel = pow(1.0 - max(dot(vViewDir, vNormalWorld), 0.0), 3.0);

    // Technological telemetry grid glowing on the night/rim side
    float grid = techGrid(p, uTime);
    vec3 techGlow = vec3(0.58, 0.77, 0.99) * grid * (0.14 + (1.0 - diffuse) * 0.35);

    vec3 color = albedo * (0.09 + diffuse * 0.95) + techGlow + vec3(0.58, 0.77, 0.99) * fresnel * (0.35 + diffuse * 0.7);
    gl_FragColor = vec4(color, 1.0);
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
  uniform vec3 uPlanetCenter;
  uniform float uPlanetRadius;
  uniform vec3 uSunDir;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    float r = length(vLocalPos.xy);
    float t = clamp((r - 1.68) / (3.15 - 1.68), 0.0, 1.0);
    float b1 = sin(t * 48.0) * 0.5 + 0.5;
    float b2 = sin(t * 118.0 + 1.2) * 0.5 + 0.5;
    float cassini = 1.0 - smoothstep(0.0, 0.045, abs(t - 0.62));
    float density = (0.35 + 0.45 * b1 + 0.2 * b2) * (1.0 - cassini * 0.88);
    float edge = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.84, 1.0, t));

    vec3 toCenter = vWorldPos - uPlanetCenter;
    vec3 sun = normalize(uSunDir);
    float proj = dot(toCenter, sun);
    float perpDist = length(toCenter - sun * proj);
    float shadow = (proj < 0.0) ? (1.0 - smoothstep(uPlanetRadius * 0.88, uPlanetRadius * 1.06, perpDist)) : 0.0;

    vec3 col = mix(vec3(0.88, 0.44, 0.28), vec3(0.82, 0.91, 1.0), b1 * 0.75 + b2 * 0.25);
    col *= mix(1.0, 0.16, shadow);
    gl_FragColor = vec4(col, density * edge * 0.72);
  }
`;

export function GasGiantWorld({
  position,
  reducedMotion,
}: {
  position: [number, number, number];
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const planetRef = useRef<THREE.Mesh>(null);
  const techRingRef = useRef<THREE.Mesh>(null);
  const moon1Ref = useRef<THREE.Group>(null);
  const moon2Ref = useRef<THREE.Group>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  const sunDir = useMemo(() => new THREE.Vector3(1.2, 0.5, 0.9).normalize(), []);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uSunDir: { value: sunDir } }), [sunDir]);
  const ringUniforms = useMemo(
    () => ({
      uPlanetCenter: { value: new THREE.Vector3(...position) },
      uPlanetRadius: { value: 1.2 },
      uSunDir: { value: sunDir },
    }),
    [position, sunDir]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (shaderRef.current && !reducedMotion) {
      shaderRef.current.uniforms.uTime.value += dt;
    }
    if (reducedMotion) return;

    if (planetRef.current) planetRef.current.rotation.y += dt * 0.12;
    if (techRingRef.current) techRingRef.current.rotation.z -= dt * 0.18;
    if (moon1Ref.current) moon1Ref.current.rotation.y += dt * 0.55;
    if (moon2Ref.current) moon2Ref.current.rotation.y -= dt * 0.32;
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.45) * 0.14;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={[0.18, 0, -0.24]}>
      <Sphere ref={planetRef} args={[1.2, 56, 56]}>
        <shaderMaterial ref={shaderRef} vertexShader={COMMON_VERTEX} fragmentShader={GAS_GIANT_FRAGMENT} uniforms={uniforms} />
      </Sphere>
      <mesh rotation={[Math.PI / 2.25, 0.12, 0]}>
        <ringGeometry args={[1.68, 3.15, 112, 1]} />
        <shaderMaterial vertexShader={RING_VERTEX} fragmentShader={RING_FRAGMENT} uniforms={ringUniforms} transparent side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* Technological Orbital Scanner Ring */}
      <Torus ref={techRingRef} args={[3.35, 0.012, 8, 96]} rotation={[Math.PI / 2.25, 0.12, 0]}>
        <meshBasicMaterial color="#E07048" transparent opacity={0.55} />
      </Torus>
      <group ref={moon1Ref} rotation={[0.35, 0, 0.1]}>
        <RealisticMoon archetype="cryo-ice" position={[2.35, 0.12, 0]} radius={0.13} tumbleSpeed={[0.08, 0.35, 0.05]} reducedMotion={reducedMotion} />
      </group>
      <group ref={moon2Ref} rotation={[-0.45, 0.5, 0]}>
        <RealisticMoon archetype="captured-asteroid" position={[-3.35, -0.15, 0.4]} radius={0.1} tumbleSpeed={[0.32, 0.45, 0.22]} reducedMotion={reducedMotion} />
      </group>
    </group>
  );
}

/* ============================================================================
 * 2. CYBER-TERRAN EXOPLANET (Continents, City-Grid Night Lights & Orbital Mesh)
 * ============================================================================ */
const TERRAN_FRAGMENT = `
  ${NOISE_GLSL}
  uniform float uTime;
  uniform vec3 uSunDir;
  varying vec3 vNormalWorld;
  varying vec3 vPositionLocal;
  varying vec3 vViewDir;

  void main() {
    vec3 p = normalize(vPositionLocal);
    float continent = fbm(p * 2.6 + vec3(1.2, 0.4, -0.8));
    float detail = fbm(p * 8.5);
    float lat = abs(p.y);

    float isLand = smoothstep(0.49, 0.53, continent);
    float isIce = smoothstep(0.74, 0.86, lat + (detail - 0.5) * 0.14);

    vec3 deepOcean = vec3(0.03, 0.11, 0.30);
    vec3 shallowSea = vec3(0.06, 0.32, 0.54);
    vec3 oceanCol = mix(deepOcean, shallowSea, smoothstep(0.32, 0.5, continent));

    vec3 landCol = mix(vec3(0.08, 0.28, 0.24), vec3(0.45, 0.38, 0.28), smoothstep(0.55, 0.78, detail));
    vec3 albedo = mix(oceanCol, landCol, isLand);
    albedo = mix(albedo, vec3(0.88, 0.94, 0.99), isIce);

    vec3 sun = normalize(uSunDir);
    float ndotl = dot(vNormalWorld, sun);
    float diffuse = smoothstep(-0.12, 0.85, ndotl);

    // Night-side futuristic city-grid & orbital data-vein luminescence
    float cityNetwork = smoothstep(0.66, 0.9, detail) * isLand * (1.0 - diffuse);
    float grid = techGrid(p, uTime) * (1.0 - diffuse) * 0.35;
    vec3 nightLights = vec3(0.94, 0.56, 0.41) * (cityNetwork * 0.85 + grid);

    vec3 halfVec = normalize(sun + vViewDir);
    float spec = pow(max(dot(vNormalWorld, halfVec), 0.0), 42.0) * (1.0 - isLand) * (1.0 - isIce) * diffuse;
    float fresnel = pow(1.0 - max(dot(vViewDir, vNormalWorld), 0.0), 3.4);
    vec3 atmo = vec3(0.58, 0.77, 0.99) * fresnel * (0.35 + diffuse * 0.85);

    vec3 color = albedo * (0.07 + diffuse * 0.95) + nightLights + vec3(0.82, 0.92, 1.0) * spec * 0.6 + atmo;
    gl_FragColor = vec4(color, 1.0);
  }
`;

export function TerranWorld({
  position,
  reducedMotion,
}: {
  position: [number, number, number];
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const earthRef = useRef<THREE.Mesh>(null);
  const orbitalGridRef = useRef<THREE.Mesh>(null);
  const moonRef = useRef<THREE.Group>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  const sunDir = useMemo(() => new THREE.Vector3(-0.8, 0.6, 1.0).normalize(), []);
  const earthUniforms = useMemo(() => ({ uTime: { value: 0 }, uSunDir: { value: sunDir } }), [sunDir]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (shaderRef.current && !reducedMotion) shaderRef.current.uniforms.uTime.value += dt;
    if (reducedMotion) return;

    if (earthRef.current) earthRef.current.rotation.y -= dt * 0.08;
    if (orbitalGridRef.current) {
      orbitalGridRef.current.rotation.y += dt * 0.06;
      orbitalGridRef.current.rotation.x += dt * 0.03;
    }
    if (moonRef.current) moonRef.current.rotation.y += dt * 0.48;
    if (groupRef.current) {
      groupRef.current.position.x = position[0] + Math.cos(state.clock.elapsedTime * 0.25) * 0.25;
      groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.35) * 0.18;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={[0.41, 0, 0.12]}>
      <Sphere ref={earthRef} args={[1.05, 56, 56]}>
        <shaderMaterial ref={shaderRef} vertexShader={COMMON_VERTEX} fragmentShader={TERRAN_FRAGMENT} uniforms={earthUniforms} />
      </Sphere>
      {/* Translucent Geodesic Orbital Defense/Comms Lattice */}
      <mesh ref={orbitalGridRef}>
        <icosahedronGeometry args={[1.22, 1]} />
        <meshBasicMaterial color="#93C5FD" wireframe transparent opacity={0.18} />
      </mesh>
      <group ref={moonRef} rotation={[-0.25, 0, 0.32]}>
        <RealisticMoon archetype="cratered-lunar" position={[1.95, 0.2, 0]} radius={0.22} tumbleSpeed={[0.04, 0.18, 0.02]} reducedMotion={reducedMotion} />
      </group>
    </group>
  );
}

/* ============================================================================
 * 3. DYSON-RINGED STAR & VOLCANIC COMPANION
 * ============================================================================ */
const STAR_FRAGMENT = `
  ${NOISE_GLSL}
  uniform float uTime;
  varying vec3 vNormalWorld;
  varying vec3 vPositionLocal;
  varying vec3 vViewDir;

  void main() {
    vec3 p = normalize(vPositionLocal);
    float plasma = fbm(p * 5.2 + vec3(uTime * 0.18, -uTime * 0.12, uTime * 0.08));
    float gran = fbm(p * 13.0 - vec3(uTime * 0.25));

    vec3 coolSpot = vec3(0.88, 0.34, 0.14);
    vec3 photosphere = vec3(0.98, 0.62, 0.22);
    vec3 hotCore = vec3(1.0, 0.95, 0.85);

    vec3 col = mix(coolSpot, photosphere, smoothstep(0.25, 0.65, plasma));
    col = mix(col, hotCore, smoothstep(0.62, 0.92, gran * plasma * 1.4));

    float limb = pow(max(dot(vViewDir, vNormalWorld), 0.0), 0.55);
    col *= (0.75 + 0.55 * limb);

    gl_FragColor = vec4(col * 1.3, 1.0);
  }
`;

export function StellarSystem({
  position,
  reducedMotion,
}: {
  position: [number, number, number];
  reducedMotion: boolean;
}) {
  const starRef = useRef<THREE.Mesh>(null);
  const dyson1Ref = useRef<THREE.Mesh>(null);
  const dyson2Ref = useRef<THREE.Mesh>(null);
  const companionOrbitRef = useRef<THREE.Group>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (shaderRef.current && !reducedMotion) shaderRef.current.uniforms.uTime.value += dt;
    if (reducedMotion) return;

    if (starRef.current) starRef.current.rotation.y += dt * 0.06;
    if (dyson1Ref.current) dyson1Ref.current.rotation.z += dt * 0.32;
    if (dyson2Ref.current) dyson2Ref.current.rotation.z -= dt * 0.24;
    if (companionOrbitRef.current) {
      companionOrbitRef.current.rotation.y += dt * 0.62;
      companionOrbitRef.current.rotation.z = 0.22;
    }
  });

  return (
    <group position={position}>
      <pointLight intensity={3.0} distance={18} color="#F0906A" />
      <Sphere ref={starRef} args={[1.1, 56, 56]}>
        <shaderMaterial ref={shaderRef} vertexShader={COMMON_VERTEX} fragmentShader={STAR_FRAGMENT} uniforms={uniforms} />
      </Sphere>
      <Sphere args={[1.38, 40, 40]}>
        <meshBasicMaterial color="#E07048" transparent opacity={0.13} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
      </Sphere>
      {/* Dyson Collector Ring 1 */}
      <Torus ref={dyson1Ref} args={[1.72, 0.025, 8, 64]} rotation={[1.1, 0.3, 0]}>
        <meshBasicMaterial color="#93C5FD" wireframe transparent opacity={0.65} />
      </Torus>
      {/* Dyson Collector Ring 2 */}
      <Torus ref={dyson2Ref} args={[1.95, 0.02, 8, 64]} rotation={[-0.7, 0.6, 0]}>
        <meshBasicMaterial color="#E07048" wireframe transparent opacity={0.55} />
      </Torus>
      <group ref={companionOrbitRef}>
        <RealisticMoon archetype="volcanic-io" position={[2.5, 0.2, 0]} radius={0.25} tumbleSpeed={[0.15, 0.42, 0.1]} reducedMotion={reducedMotion} />
      </group>
    </group>
  );
}

/* ============================================================================
 * 4. CYBER-FORTRESS CRATERED WORLD + TUMBLING ASTEROID BELT
 * ============================================================================ */
const CRATER_FRAGMENT = `
  ${NOISE_GLSL}
  uniform float uTime;
  uniform vec3 uSunDir;
  varying vec3 vNormalWorld;
  varying vec3 vPositionLocal;
  varying vec3 vViewDir;

  void main() {
    vec3 p = normalize(vPositionLocal);
    float terrain = fbm(p * 4.5);
    float craters = abs(sin(fbm(p * 11.0) * 10.0));
    float ridge = smoothstep(0.15, 0.55, craters);

    vec3 basalt = vec3(0.14, 0.16, 0.22);
    vec3 regolith = vec3(0.36, 0.40, 0.50);
    vec3 frost = vec3(0.68, 0.84, 0.96);

    vec3 albedo = mix(basalt, regolith, terrain);
    albedo = mix(albedo, frost, smoothstep(0.7, 0.92, ridge * terrain));

    float ndotl = dot(vNormalWorld, normalize(uSunDir));
    float diffuse = smoothstep(-0.1, 0.85, ndotl);
    float grid = techGrid(p, uTime);
    float fresnel = pow(1.0 - max(dot(vViewDir, vNormalWorld), 0.0), 3.6);

    vec3 color = albedo * (0.08 + diffuse * 0.95) + vec3(0.88, 0.44, 0.28) * grid * 0.35 + vec3(0.58, 0.77, 0.99) * fresnel * 0.32;
    gl_FragColor = vec4(color, 1.0);
  }
`;

export function CrateredAsteroidWorld({
  position,
  reducedMotion,
}: {
  position: [number, number, number];
  reducedMotion: boolean;
}) {
  const planetRef = useRef<THREE.Mesh>(null);
  const shieldRef = useRef<THREE.Mesh>(null);
  const beltRef = useRef<THREE.Group>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const sunDir = useMemo(() => new THREE.Vector3(0.9, 0.7, 0.8).normalize(), []);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uSunDir: { value: sunDir } }), [sunDir]);

  const asteroids = useMemo(() => {
    const items: { pos: [number, number, number]; scale: number; rot: [number, number, number] }[] = [];
    for (let i = 0; i < 34; i++) {
      const angle = (i / 34) * Math.PI * 2;
      const radius = 1.75 + ((i * 7) % 11) * 0.08;
      const y = (((i * 13) % 9) - 4) * 0.07;
      items.push({
        pos: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
        scale: 0.045 + ((i * 3) % 5) * 0.015,
        rot: [i * 0.5, i * 0.9, i * 0.3],
      });
    }
    return items;
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (shaderRef.current && !reducedMotion) shaderRef.current.uniforms.uTime.value += dt;
    if (reducedMotion) return;

    if (planetRef.current) {
      planetRef.current.rotation.x += dt * 0.05;
      planetRef.current.rotation.y += dt * 0.09;
    }
    if (shieldRef.current) {
      shieldRef.current.rotation.y -= dt * 0.08;
    }
    if (beltRef.current) {
      beltRef.current.rotation.y -= dt * 0.22;
      beltRef.current.rotation.z += dt * 0.04;
    }
  });

  return (
    <group position={position} rotation={[0.32, 0.15, -0.25]}>
      <Sphere ref={planetRef} args={[1.08, 48, 48]}>
        <shaderMaterial ref={shaderRef} vertexShader={COMMON_VERTEX} fragmentShader={CRATER_FRAGMENT} uniforms={uniforms} />
      </Sphere>
      <mesh ref={shieldRef}>
        <icosahedronGeometry args={[1.28, 1]} />
        <meshBasicMaterial color="#E07048" wireframe transparent opacity={0.18} />
      </mesh>
      <group ref={beltRef} rotation={[0.25, 0, -0.15]}>
        {asteroids.map((a, idx) => (
          <mesh key={idx} position={a.pos} rotation={a.rot} scale={a.scale}>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.92} metalness={0.15} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
