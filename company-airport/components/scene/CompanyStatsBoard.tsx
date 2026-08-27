'use client';

import { useEffect, useMemo } from 'react';

import { companyStatsLines, statsSignature } from '@/lib/hud/companyStats';
import { COMPANY_STATS_BOARD } from '@/lib/three/airportLayout';
import { buildCompanyStatsFace } from '@/lib/three/companyStatsFace';
import { PALETTE } from '@/lib/three/palette';
import { useAppStore } from '@/store';
import { useFocusHandlers } from '@/components/scene/useFocusable';
import { boundsFromCentreSize } from '@/lib/three/objectBounds';

// "This is our company" — the terminal's own board, on the concourse beside the doors.
//
// The terminal is the building that represents the organisation and the first thing the
// experience looks at, and it carried no information at all: the only building sign in the
// scene said "Fuel center". Every number here is real and comes from the same
// portfolioCounts() the top filter chips and the Control Tower read, so the physical board
// and the dashboard behind it cannot contradict each other.
//
// One canvas texture, two meshes. It is a landmark to be read at a glance on the way past,
// not a dashboard — the detail lives in the tower.

export function CompanyStatsBoard() {
  const flightOrder = useAppStore((state) => state.flightOrder);
  const flightsById = useAppStore((state) => state.flights);
  const employeesById = useAppStore((state) => state.employees);
  const technologiesById = useAppStore((state) => state.technologies);

  // Derived in the component body, never inside a selector — a selector returning a fresh
  // array trips subscribeWithSelector into an update loop.
  const lines = companyStatsLines(
    flightOrder,
    flightsById,
    Object.values(employeesById),
    Object.values(technologiesById),
  );
  const signature = statsSignature(lines);

  // Memoized on WHAT THE SIGN SHOWS, not on the data's identity: the 60-second refresh poll
  // rebuilds the flights record wholesale, so keying on the object would redraw and re-upload
  // this texture every minute for no visible change.
  const face = useMemo(
    () => buildCompanyStatsFace(lines),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- signature is the value form of `lines`
    [signature],
  );

  // Textures we create are ours to dispose; the useGLTF originals are shared and are not.
  useEffect(() => () => face.texture.dispose(), [face]);

  const height = COMPANY_STATS_BOARD.width / face.aspect;
  const [x, , z] = COMPANY_STATS_BOARD.position;
  const y = COMPANY_STATS_BOARD.centreHeight;

  // Analytic bounds: the board is fully described by COMPANY_STATS_BOARD plus the face's own
  // aspect, so there is nothing to measure and nothing that can drift.
  const focusHandlers = useFocusHandlers({
    id: 'companyStats',
    kind: 'statsBoard',
    bounds: boundsFromCentreSize([x, y, z], [COMPANY_STATS_BOARD.width, height, 0.4]),
  });

  return (
    <group position={[x, 0, z]} rotation={[0, COMPANY_STATS_BOARD.yaw, 0]} {...focusHandlers}>
      {/* The face. Unlit and toneMapped={false} so it reads as a self-lit board under both
          the night sky and the midday sun, the same treatment the departure board's face
          gets — and so bloom picks up its accent lettering. */}
      <mesh position={[0, y, 0.06]}>
        <planeGeometry args={[COMPANY_STATS_BOARD.width, height]} />
        <meshBasicMaterial map={face.texture} toneMapped={false} />
      </mesh>

      {/* Casing and a pair of legs, so it stands on the forecourt rather than floating. */}
      <mesh position={[0, y, 0]} castShadow receiveShadow>
        <boxGeometry args={[COMPANY_STATS_BOARD.width + 0.3, height + 0.3, 0.22]} />
        <meshStandardMaterial color={PALETTE.slate} roughness={0.7} metalness={0.25} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (COMPANY_STATS_BOARD.width * 0.3), (y - height / 2) / 2, 0]}
          castShadow
        >
          <boxGeometry args={[0.16, y - height / 2, 0.16]} />
          <meshStandardMaterial color={PALETTE.slate} roughness={0.6} metalness={0.35} />
        </mesh>
      ))}
    </group>
  );
}
