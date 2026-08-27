// Mirror of store/types.ts's SceneStep. Geometry checks need the enum's VALUES only.
// A plain frozen object rather than a TS `enum`, because node's strip-only type stripping
// rejects enums (they emit runtime code); the member names and numbers are identical.
export const SceneStep = Object.freeze({
  OpenAirport: 0,
  CheckIn: 1,
  OurFlights: 2,
  SelectFlight: 3,
  FlightBreakdown: 4,
  DepartureBoard: 5,
  ControlTower: 6,
  Optimization: 7,
  TakeoffDestination: 8,
  Portfolio: 9,
});
