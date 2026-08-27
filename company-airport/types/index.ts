// Shared data model — mirrors ARCHITECTURE.md Section D.
// "Flight" is the frontend/3D-domain alias for the backend entity "Project".

export type Department =
  | 'Engineering'
  | 'Product'
  | 'Design'
  | 'Data/AI'
  | 'Operations'
  | 'Sales'
  | 'Executive';

export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';

export type FlightStatus = 'OnTime' | 'AtRisk' | 'Delayed' | 'Boarding' | 'Departed' | 'Arrived';

export type TechCategory =
  | 'frontend'
  | 'backend'
  | 'database'
  | 'infrastructure'
  | 'ai-ml'
  | 'devops'
  | 'security';

export type AircraftType = 'narrow-body' | 'wide-body' | 'cargo';

export type LifecycleState = 'Supported' | 'Deprecated';

export type ModernizationReadiness = 'Ready' | 'Needs Upgrade';

/** Lifecycle risk, derived by the API from the technology's EOL date at read time. */
export type TechRiskLevel = 'eol' | 'approaching' | 'deprecated' | 'supported';

export interface TechRisk {
  level: TechRiskLevel;
  /** Negative once the date has passed; null when the technology has no published EOL. */
  daysToEol: number | null;
  /** Ready for display: "EOL since Apr 2022", "EOL in 69 days". */
  label: string;
}

export type ReadinessLevel = 'ready' | 'review' | 'hold';

/** The Control Tower's decision, computed by the API so 3D, dashboard and export agree. */
export interface Readiness {
  level: ReadinessLevel;
  reasons: string[];
  clearable: boolean;
}

/** A rated skill. Proficiency is 1..5; the name matches Technology.name where it is one. */
export interface EmployeeSkill {
  name: string;
  proficiency: number;
}

export type FeatureReusability = 'ReadyForReuse' | 'NeedsAdaptation' | 'Internal';

/** A capability already shipped by one project, catalogued for reuse by another. */
export interface Feature {
  id: string;
  name: string;
  slug: string;
  description?: string;
  docUrl?: string;
  reusabilityStatus: FeatureReusability;
  projectId: string;
  projectName: string;
  owner?: { id: string; name: string; email: string; team: string; role: string };
  technologies: { id: string; name: string; version: string }[];
}

export interface Employee {
  id: string;
  name: string;
  /** Needed by the roster editor — it is the natural key the API dedupes creates on. */
  email: string;
  avatarUrl?: string;
  department: Department;
  team: string;
  role: string;
  skills: EmployeeSkill[];
  /** 3D-presentation only, not business-meaningful. */
  assignedLaneIndex?: number;
  experienceYears: number;
  assignedFlightId: string | null;
  readyToBoard: boolean;
}

/** A project that uses a given technology — the reverse of a project's own stack list. */
export interface TechnologyUsage {
  id: string;
  code: string;
  name: string;
  status: string;
  projectType: 'ClientProject' | 'CompanyProduct' | null;
  completionPct: number;
}

export interface Technology {
  id: string;
  name: string;
  category: TechCategory;
  /** Adoption: every project using this technology. */
  usedByProjects: TechnologyUsage[];
  logoUrl?: string;
  /** Directly stored, curated "trusted/latest" flag. */
  isModern: boolean;
  /** 0..1, AI-service-derived — drives degraded-part material in the exploded view. */
  modernizationScore: number;
  /** AI-service-derived. */
  recommendedReplacementId?: string;
  version: string;
  healthPct: number;
  lifecycleState: LifecycleState;
  securityRating: number;
  reliabilityScore: number;
  modernizationReadiness: ModernizationReadiness;
  /** API-derived from eolDate — never stored, since "approaching" ages every day. */
  risk: TechRisk;
  /** Another version of this same technology is in use somewhere in the estate. */
  isDuplicate: boolean;
  versionsInUse: number;
  /** How many live projects depend on it. */
  projectCount: number;
}

export interface FlightTechMapping {
  technologyId: string;
  /** Matches the GLTF part's `extras.techSlotId`. */
  techSlotId: string;
}

/** Client work vs internal product. Null when the project has not been classified. */
export type ProjectType = 'Client Project' | 'Company Product';

/** One weighted input to a project's execution velocity. */
export interface VelocityComponent {
  key: 'schedule' | 'skillCoverage' | 'teamSize' | 'relevantExperience' | 'status';
  label: string;
  score: number | null;
  weight: number;
  detail: string;
}

/**
 * API-derived execution velocity. Distinct from `progressPct` (how far) and from the
 * AI-owned health score — this is how well the project is being executed right now, and
 * it is what drives the aircraft's SPEED while completion drives its POSITION.
 */
export interface Velocity {
  score: number;
  label: 'High' | 'Steady' | 'Slow' | 'Stalled';
  components: VelocityComponent[];
  /** Components below the concern threshold, worst first — "why is this slow?". */
  concerns: VelocityComponent[];
  /** False when too little real data exists to make any claim. */
  determinable: boolean;
}

export interface Flight {
  id: string;
  /** Server-generated project code, e.g. "PRJ-AI-01". */
  code?: string;
  /** Creation timestamp — the stable order stands are assigned by. */
  createdAt?: string;
  name: string;
  status: FlightStatus;
  priority: Priority;
  startDate: string;
  targetDate: string;
  progressPct: number;
  /** AI-service-derived predicted completion date. */
  eta: string | null;
  /** AI-service-derived delivery health. NOT the same thing as execution velocity. */
  velocityScore: number;
  /** API-derived execution velocity, with the components that explain it. */
  velocity: Velocity;
  /** Client work vs internal product; null when unclassified. */
  projectType: ProjectType | null;
  techStack: FlightTechMapping[];
  teamEmployeeIds: string[];
  aircraftType: AircraftType;
  /** Deterministically allocated, not hand-authored per business meaning. */
  parkingSlotPosition: [number, number, number];
  /** Y-rotation that parks the aircraft nose-in to its pier. See lib/three/gateLayout.ts. */
  parkingHeading: number;
  /** Gate-bay id (e.g. "A1"), assigned by fleet index via lib/three/gateLayout.ts. */
  gate: string;
  projectManager: string;
  /** 1..5. */
  businessCriticalityRating: number;
  /** The business/product goal this project serves — the real "destination". */
  businessCapability: string | null;
  /** API-derived departure readiness. The 3D departure obeys this physically. */
  readiness: Readiness;
  /** The append-only delivery audit trail, oldest first. Empty until the API returns it. */
  statusHistory: FlightStatusChange[];
}

/** One entry in a project's status audit trail. */
export interface FlightStatusChange {
  status: FlightStatus;
  note: string | null;
  changedAt: string;
  changedBy: string | null;
}
