import type { StateCreator } from 'zustand';

import type { AppState, DataSlice } from './types';

export const createDataSlice: StateCreator<AppState, [], [], DataSlice> = (set) => ({
  employees: {},
  flights: {},
  technologies: {},
  features: {},
  employeeOrder: [],
  flightOrder: [],
  featureOrder: [],
  status: 'idle',
  hydrate: ({ employees, flights, technologies, features = [] }) =>
    set({
      employees: Object.fromEntries(employees.map((employee) => [employee.id, employee])),
      flights: Object.fromEntries(flights.map((flight) => [flight.id, flight])),
      technologies: Object.fromEntries(technologies.map((technology) => [technology.id, technology])),
      features: Object.fromEntries(features.map((feature) => [feature.id, feature])),
      employeeOrder: employees.map((employee) => employee.id),
      flightOrder: flights.map((flight) => flight.id),
      featureOrder: features.map((feature) => feature.id),
      status: 'ready',
    }),
  setStatus: (status) => set({ status }),
  applyAiInsight: (flightId, insight) =>
    set((state) => {
      const flight = state.flights[flightId];
      if (!flight) return state;
      return {
        flights: {
          ...state.flights,
          [flightId]: {
            ...flight,
            velocityScore: insight.velocityScore ?? flight.velocityScore,
            eta: insight.eta !== undefined ? insight.eta : flight.eta,
          },
        },
      };
    }),
  setEmployeeReadyToBoard: (employeeId, ready) =>
    set((state) => {
      const employee = state.employees[employeeId];
      if (!employee) return state;
      return {
        employees: {
          ...state.employees,
          [employeeId]: { ...employee, readyToBoard: ready },
        },
      };
    }),
});
