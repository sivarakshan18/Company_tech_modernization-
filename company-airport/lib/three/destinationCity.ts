// The shape of a destination "city" — the hash-derived skyline that stands at a project's
// destination point. Extracted from PortfolioDestinations so that step 9's single-destination
// site (DeliveryDestination) and the portfolio's every-destination field derive the SAME
// towers from the same id, and the two views can never disagree about what a destination
// looks like. Pure derivation only — each consumer owns its own instancing/drawing.

import { hashToUnitInterval } from '@/lib/hash';

export const TOWER_COUNT = 6;
export const CITY_RADIUS = 20;
export const DISC_RADIUS = CITY_RADIUS * 2.1;

export interface DestinationTower {
  position: [number, number, number];
  scale: [number, number, number];
}

/**
 * The hash-placed skyline around a destination centred at (x, z). A shorter, sparser
 * skyline than a real city: a dozen of these can share the portfolio frame, and full
 * cities would read as clutter rather than as destinations.
 */
export function destinationTowers(flightId: string, x: number, z: number): DestinationTower[] {
  return Array.from({ length: TOWER_COUNT }, (_, index) => {
    const angle = hashToUnitInterval(`${flightId}:city:${index}:angle`) * Math.PI * 2;
    const radius = Math.sqrt(hashToUnitInterval(`${flightId}:city:${index}:radius`)) * CITY_RADIUS;
    const height = 5 + hashToUnitInterval(`${flightId}:city:${index}:height`) * 18;
    const width = 2.5 + hashToUnitInterval(`${flightId}:city:${index}:width`) * 3;
    return {
      position: [x + Math.cos(angle) * radius, height / 2, z + Math.sin(angle) * radius] as [
        number,
        number,
        number,
      ],
      scale: [width, height, width] as [number, number, number],
    };
  });
}
