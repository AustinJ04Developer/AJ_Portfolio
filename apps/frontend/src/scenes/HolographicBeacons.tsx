import { useMemo, useState } from 'react';
import { Html, Line, Sparkles } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';

interface BeaconSpec {
  id: string;
  anchor: [number, number, number];
  elbow: [number, number, number];
  screenPos: [number, number, number];
  code: string;
  title: string;
  subtitle: string;
  busId: string;
  accent: string;
  secondary: string;
}

const BEACONS: BeaconSpec[] = [
  {
    id: 'beacon-frontend',
    anchor: [2.85, 0.95, 0.2],
    elbow: [3.2, 1.65, 0.2],
    screenPos: [3.45, 2.05, 0.2],
    code: 'SYS // FRONTEND',
    title: 'React & TypeScript',
    subtitle: 'Three.js • WebGL • Glass UI',
    busId: 'UI-01',
    accent: '#93C5FD',
    secondary: '#E07048',
  },
  {
    id: 'beacon-backend',
    anchor: [-3.35, 0.65, -15.3],
    elbow: [-3.75, 1.35, -15.1],
    screenPos: [-4.0, 1.75, -15.0],
    code: 'API // BACKEND',
    title: 'Spring Boot & PostgreSQL',
    subtitle: 'Java 21 • Security • Flyway',
    busId: 'BE-02',
    accent: '#E07048',
    secondary: '#93C5FD',
  },
  {
    id: 'beacon-projects',
    anchor: [1.85, 0.15, -22.2],
    elbow: [2.25, 0.95, -22.0],
    screenPos: [2.5, 1.35, -22.0],
    code: 'PATH // PROJECTS',
    title: 'Project Awakening',
    subtitle: 'Full-Stack Case Studies',
    busId: 'PRJ-03',
    accent: '#93C5FD',
    secondary: '#E07048',
  },
  {
    id: 'beacon-ai',
    anchor: [3.75, 0.35, -30.3],
    elbow: [4.1, 1.1, -30.1],
    screenPos: [4.35, 1.5, -30.0],
    code: 'AI // DYSON ENGINE',
    title: 'Python & FastAPI',
    subtitle: 'Grounded Portfolio Q&A',
    busId: 'AI-04',
    accent: '#F0906A',
    secondary: '#93C5FD',
  },
  {
    id: 'beacon-infra',
    anchor: [-2.75, -0.85, -44.1],
    elbow: [-3.15, -0.1, -43.9],
    screenPos: [-3.4, 0.3, -43.8],
    code: 'OPS // CLOUD',
    title: 'Docker & Object Store',
    subtitle: 'Containers • S3 / LocalFS',
    busId: 'OPS-05',
    accent: '#93C5FD',
    secondary: '#E07048',
  },
];

function SingleBeacon({ beacon, compact }: { beacon: BeaconSpec; compact: boolean }) {
  const [inSector, setInSector] = useState(false);

  const linePoints = useMemo(
    () => [beacon.anchor, beacon.elbow, beacon.screenPos],
    [beacon.anchor, beacon.elbow, beacon.screenPos]
  );

  // Only show this holographic screen when the camera is in its sector
  // so distant screens never stack behind or overlap current content.
  useFrame(({ camera }) => {
    const dz = camera.position.z - beacon.screenPos[2];
    const visibleNow = dz > 1.5 && dz < 11.5;
    if (visibleNow !== inSector) {
      setInSector(visibleNow);
    }
  });

  if (compact || !inSector) return null;

  return (
    <group>
      <mesh position={beacon.anchor}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshBasicMaterial color={beacon.accent} />
      </mesh>

      <Line
        points={linePoints}
        color={beacon.accent}
        lineWidth={1}
        transparent
        opacity={0.65}
      />

      <Sparkles
        position={beacon.screenPos}
        count={18}
        scale={[1.8, 0.9, 0.6]}
        size={2.2}
        speed={0.45}
        opacity={0.85}
        color={beacon.accent}
      />

      <Html
        position={beacon.screenPos}
        center
        zIndexRange={[1, 5]}
        style={{ pointerEvents: 'none' }}
      >
        <div
          className="relative w-64 select-none overflow-hidden rounded-xl border bg-gradient-to-br from-[#12182B]/80 via-[#0B0E18]/75 to-[#1B1418]/75 px-3.5 py-2.5 shadow-[0_0_28px_rgba(147,197,253,0.28),inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-xl"
          style={{ borderColor: `${beacon.accent}70` }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 260 100"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
            fill="none"
          >
            <path d="M0 18 H42 L56 32 H112" stroke={beacon.accent} strokeWidth="1" />
            <path d="M260 82 H208 L192 66 H148" stroke={beacon.secondary} strokeWidth="1" />
            <circle cx="112" cy="32" r="2.2" fill={beacon.accent} />
            <circle cx="148" cy="66" r="2.2" fill={beacon.secondary} />
          </svg>

          <span
            className="pointer-events-none absolute right-2.5 top-2 h-1.5 w-1.5 animate-ping rounded-full"
            style={{ backgroundColor: beacon.accent }}
          />
          <span
            className="pointer-events-none absolute bottom-2 left-2.5 h-1 w-1 animate-pulse rounded-full"
            style={{ backgroundColor: beacon.secondary }}
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1">
              <span
                className="font-mono text-[10px] font-medium uppercase tracking-[0.16em]"
                style={{ color: beacon.accent }}
              >
                {beacon.code}
              </span>
              <span
                className="rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold"
                style={{
                  backgroundColor: `${beacon.secondary}26`,
                  color: beacon.secondary,
                }}
              >
                {beacon.busId}
              </span>
            </div>

            <p className="mt-1.5 font-display text-[17px] font-bold leading-snug text-[#FFFFFF]">
              {beacon.title}
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-[#D0E8FF]/90">
              {beacon.subtitle}
            </p>
          </div>
        </div>
      </Html>
    </group>
  );
}

/**
 * Sector-culled sparkling holographic screens so only the active planet's
 * screen renders at a time and never overlaps page content or other cards.
 */
export function HolographicBeacons() {
  const { size } = useThree();
  const isCompact = size.width < 900;

  return (
    <group>
      {BEACONS.map((b) => (
        <SingleBeacon key={b.id} beacon={b} compact={isCompact} />
      ))}
    </group>
  );
}
