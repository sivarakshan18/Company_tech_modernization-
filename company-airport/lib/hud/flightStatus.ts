import { PALETTE } from '@/lib/three/palette';
import type { FlightStatus } from '@/types';

// Status color is reserved/fixed per state (never reused for anything else) and
// always paired with a text label in the UI — color is a redundant cue, not the
// sole identifier. Colors source from lib/three/palette.ts so the 3D scene and DOM
// HUD never drift.
//
// Labels are SENTENCE CASE, not uppercase: the reference operations interface uses
// no uppercase and no letter-spaced tracking anywhere, and shouting status text was
// the loudest remaining departure from it.
export const FLIGHT_STATUS_ORDER: FlightStatus[] = [
  'OnTime',
  'Boarding',
  'AtRisk',
  'Delayed',
  'Departed',
  'Arrived',
];

export const FLIGHT_STATUS_LABEL: Record<FlightStatus, string> = {
  OnTime: 'On time',
  Boarding: 'Boarding',
  AtRisk: 'At risk',
  Delayed: 'Delayed',
  Departed: 'Departed',
  Arrived: 'Arrived',
};

export const FLIGHT_STATUS_COLOR: Record<FlightStatus, string> = {
  // Green means healthy, amber means attention, red means late — the ordinary reading, and
  // the one the night colour system is built around. The cyan accent is NOT a status: it
  // means "you are looking at this", so reusing it for "on time" would make every selected
  // aircraft look healthy.
  OnTime: PALETTE.emerald,
  Boarding: PALETTE.cyan,
  AtRisk: PALETTE.amber,
  Delayed: PALETTE.coral,
  // Departed/Arrived are terminal states; they read as quiet slate rather than competing
  // with the live tiers. Violet is reserved for account affordances and is deliberately
  // not reused here.
  Departed: '#7F8F99',
  Arrived: PALETTE.emerald,
};
