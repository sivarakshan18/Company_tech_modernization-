import { COMPANY_STATS_BOARD, TERMINAL_FOOTPRINT } from '../../lib/three/airportLayout.ts';
import {
  GATE_X_OFFSETS,
  GATE_Z,
  QUEUE_HEAD_Z,
  QUEUE_LANE_HALF_WIDTH,
  QUEUE_SLOT_SPACING,
} from '../../lib/three/checkInLayout.ts';

const zoneX = TERMINAL_FOOTPRINT.centreX;
console.log('terminal centreX', zoneX, 'width', TERMINAL_FOOTPRINT.width, 'frontFaceZ', TERMINAL_FOOTPRINT.frontFaceZ);
console.log('board position   ', COMPANY_STATS_BOARD.position, 'width', COMPANY_STATS_BOARD.width);
console.log('gate lane x (world):', GATE_X_OFFSETS.map((o) => (zoneX + o).toFixed(1)).join(', '));
console.log('gate z', GATE_Z.toFixed(1), 'queue head z', QUEUE_HEAD_Z.toFixed(1), 'lane half width', QUEUE_LANE_HALF_WIDTH);

const bx = COMPANY_STATS_BOARD.position[0];
const bz = COMPANY_STATS_BOARD.position[2];
const halfW = COMPANY_STATS_BOARD.width / 2 + 0.2;
let clash: string | null = null;
for (const o of GATE_X_OFFSETS) {
  const laneX = zoneX + o;
  if (Math.abs(laneX - bx) < halfW + QUEUE_LANE_HALF_WIDTH) {
    clash = `lane at x=${laneX.toFixed(1)} vs board x=${bx.toFixed(1)}`;
  }
}
console.log(clash ? `CLASH: ${clash}` : 'clear of every queue lane');
console.log('board z', bz.toFixed(1), '| queue occupies z from', GATE_Z.toFixed(1), 'outward to ~', (QUEUE_HEAD_Z + QUEUE_SLOT_SPACING * 8).toFixed(1));
