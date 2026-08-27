import type { StateCreator } from 'zustand';

import { checkInLaneCount } from '@/lib/three/checkInLayout';
import type { Employee, Flight } from '@/types';

import type { AppState, InstancingSlice } from './types';

/**
 * The identity of the cast, as a value.
 *
 * hydrate() rebuilds `employeeOrder`/`flightOrder` on every poll, so an object or array
 * identity check would fire constantly. What actually matters is whether the SET of ids
 * changed — a string is the cheapest thing that compares by value.
 */
function castKeyOf(employees: Employee[], flights: Flight[]): string {
  return `${employees.map((e) => e.id).join()}|${flights.map((f) => f.id).join()}`;
}

export const createInstancingSlice: StateCreator<AppState, [], [], InstancingSlice> = (set, get) => ({
  employeeInstances: [],
  aircraftInstances: [],
  castKey: '',
  setEmployeeInstances: (employeeInstances) => set({ employeeInstances }),
  setAircraftInstances: (aircraftInstances) => set({ aircraftInstances }),
  updateAircraftInstance: (flightId, patch) =>
    set((state) => ({
      aircraftInstances: state.aircraftInstances.map((instance) =>
        instance.flightId === flightId ? { ...instance, ...patch } : instance,
      ),
    })),
  // Lives on the store rather than in ExperienceRoot's polling closure because there are now
  // TWO ways the cast changes: the 60-second refresh, and a roster write from the check-in
  // panel. A closure-local key only knew about the first, so an added employee did not reach
  // the 3D crowd until the next tick.
  seatCast: (employees, flights) => {
    const key = castKeyOf(employees, flights);
    if (key === get().castKey) return;
    set({
      castKey: key,
      employeeInstances: employees.map((employee, index) => ({
        employeeId: employee.id,
        pathT: employees.length > 0 ? index / employees.length : 0,
        phaseOffset: (index * 0.37) % 1,
        laneIndex:
          employee.assignedLaneIndex ??
          index % Math.max(checkInLaneCount(employees.length), 1),
      })),
      aircraftInstances: flights.map((flight) => ({
        flightId: flight.id,
        taxiT: 0,
        state: 'parked' as const,
        speed: 0,
      })),
    });
  },
});
