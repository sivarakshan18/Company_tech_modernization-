import { pickFromHash } from '@/lib/hash';
import { computeStandLayout } from '@/lib/three/gateLayout';
import type {
  AircraftType,
  Department,
  Employee,
  Feature,
  Flight,
  FlightStatus,
  LifecycleState,
  ModernizationReadiness,
  Priority,
  ProjectType,
  Readiness,
  Technology,
  TechCategory,
  TechnologyUsage,
  TechRisk,
  Velocity,
} from '@/types';

// Adapters from company-airport-api's real-domain JSON (Project/Employee/Technology,
// see CLAUDE.md's Data model) to this app's Flight-named/3D-presentation types. Fields
// with no backend column (gate/aircraftType/parkingSlotPosition/
// techSlotId) are deterministic hash-from-id placements per CLAUDE.md's Data model
// section — computed here, never persisted.

// Prisma's @map only renames the DB column value, not the JSON enum member the API
// returns — these three enums need an explicit relabel back to this app's casing.
const DEPARTMENT_FROM_API: Record<string, Department> = {
  Engineering: 'Engineering',
  Product: 'Product',
  Design: 'Design',
  DataAi: 'Data/AI',
  Operations: 'Operations',
  Sales: 'Sales',
  Executive: 'Executive',
};

/**
 * The same relabel in reverse, for WRITES.
 *
 * The API speaks Prisma's schema member names, so a create/update has to send `DataAi`
 * where the UI holds `Data/AI` — posting the display string is rejected by the backend's
 * enum guard. Derived from DEPARTMENT_FROM_API rather than typed twice, so the two can
 * never disagree.
 */
export const DEPARTMENT_TO_API: Record<Department, string> = Object.fromEntries(
  Object.entries(DEPARTMENT_FROM_API).map(([api, ui]) => [ui, api]),
) as Record<Department, string>;

const TECH_CATEGORY_FROM_API: Record<string, TechCategory> = {
  frontend: 'frontend',
  backend: 'backend',
  database: 'database',
  infrastructure: 'infrastructure',
  aiMl: 'ai-ml',
  devops: 'devops',
  security: 'security',
};

const MODERNIZATION_READINESS_FROM_API: Record<string, ModernizationReadiness> = {
  Ready: 'Ready',
  NeedsUpgrade: 'Needs Upgrade',
};

const PROJECT_STATUS_TO_FLIGHT_STATUS: Record<string, FlightStatus> = {
  Planning: 'Boarding',
  OnTrack: 'OnTime',
  AtRisk: 'AtRisk',
  Delayed: 'Delayed',
  Active: 'Departed',
  Delivered: 'Arrived',
};

const AIRCRAFT_TYPES: readonly AircraftType[] = ['narrow-body', 'wide-body', 'cargo'];
export interface ApiEmployee {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  department: string;
  team: string;
  role: string;
  skills: { name: string; proficiency: number }[];
  experienceYears: number;
  isAvailableForAssignment: boolean;
  projectAssignments: { projectId: string }[];
}

export interface ApiTechnology {
  id: string;
  name: string;
  version: string;
  category: string;
  logoUrl: string | null;
  isModern: boolean;
  modernizationScore: number;
  healthPct: number;
  lifecycleState: string;
  securityRating: number;
  reliabilityScore: number;
  modernizationReadiness: string;
  recommendationsAsCurrent: { recommendedTechnologyId: string }[];
  risk: TechRisk;
  duplicate: { isDuplicate: boolean; versionsInUse: number };
  usedByProjects: TechnologyUsage[];
  projectCount: number;
}

export interface ApiProject {
  id: string;
  code: string;
  /** Creation timestamp — the STABLE ordering stands are assigned by (see getFlights). */
  createdAt: string;
  name: string;
  status: string;
  priority: string;
  startDate: string;
  targetDate: string;
  predictedDeliveryDate: string | null;
  completionPct: number;
  healthScore: number;
  businessCriticalityRating: number;
  projectManager: { name: string } | null;
  businessCapability: { name: string } | null;
  technologies: { technologyId: string }[];
  teamEmployees: { employeeId: string }[];
  readiness: Readiness;
  velocity: Velocity;
  /**
   * PRISMA MEMBER NAME, not the mapped database value — `"ClientProject"`, never
   * `"Client Project"`. `@map` on an enum value renames only the database representation;
   * the generated client and therefore this API always emit the schema member name. Same
   * trap as `DataAi` and `aiMl`, and it is relabelled the same way below.
   */
  projectType: 'ClientProject' | 'CompanyProduct' | null;
  /** Append-only status audit trail, oldest first. */
  statusHistory?: {
    status: string;
    note: string | null;
    changedAt: string;
    changedBy: { name: string } | null;
  }[];
}

/** The relabel for the enum trap above. */
const PROJECT_TYPE_LABEL: Record<'ClientProject' | 'CompanyProduct', ProjectType> = {
  ClientProject: 'Client Project',
  CompanyProduct: 'Company Product',
};

/** The reusable-feature catalog row, as GET /features returns it. */
export interface ApiFeature {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  docUrl: string | null;
  reusabilityStatus: string;
  project: { id: string; name: string; code: string };
  ownerEmployee: { id: string; name: string; email: string; team: string; role: string } | null;
  technologies: { technology: { id: string; name: string; version: string } }[];
}

export function adaptEmployee(api: ApiEmployee): Employee {
  return {
    id: api.id,
    name: api.name,
    email: api.email,
    avatarUrl: api.avatarUrl ?? undefined,
    department: DEPARTMENT_FROM_API[api.department] ?? 'Engineering',
    team: api.team,
    role: api.role,
    // Narrowed rather than passed through: the API row carries ids and timestamps the
    // scene has no use for, and every one of them ships to the browser on each refresh.
    skills: api.skills.map((skill) => ({ name: skill.name, proficiency: skill.proficiency })),
    experienceYears: api.experienceYears,
    assignedFlightId: api.projectAssignments[0]?.projectId ?? null,
    readyToBoard: api.isAvailableForAssignment,
  };
}

export function adaptTechnology(api: ApiTechnology): Technology {
  return {
    id: api.id,
    name: api.name,
    version: api.version,
    category: TECH_CATEGORY_FROM_API[api.category] ?? 'infrastructure',
    logoUrl: api.logoUrl ?? undefined,
    isModern: api.isModern,
    modernizationScore: api.modernizationScore,
    recommendedReplacementId: api.recommendationsAsCurrent[0]?.recommendedTechnologyId,
    healthPct: api.healthPct,
    lifecycleState: api.lifecycleState as LifecycleState,
    securityRating: api.securityRating,
    reliabilityScore: api.reliabilityScore,
    modernizationReadiness: MODERNIZATION_READINESS_FROM_API[api.modernizationReadiness] ?? 'Ready',
    risk: api.risk,
    isDuplicate: api.duplicate.isDuplicate,
    versionsInUse: api.duplicate.versionsInUse,
    usedByProjects: api.usedByProjects ?? [],
    projectCount: api.projectCount,
  };
}

export function adaptFeature(api: ApiFeature): Feature {
  return {
    id: api.id,
    name: api.name,
    slug: api.slug,
    description: api.description ?? undefined,
    docUrl: api.docUrl ?? undefined,
    reusabilityStatus: (api.reusabilityStatus as Feature['reusabilityStatus']) ?? 'Internal',
    projectId: api.project.id,
    projectName: api.project.name,
    owner: api.ownerEmployee ?? undefined,
    technologies: api.technologies.map((link) => link.technology),
  };
}

/**
 * `fleetIndex`/`fleetSize` place the project on the apron. Stands are allocated by index
 * rather than by hashing the id, because a hash can hand the same bay to two projects and
 * park them inside each other — see lib/three/gateLayout.ts.
 */
export function adaptProject(api: ApiProject, fleetIndex: number, fleetSize: number): Flight {
  const stands = computeStandLayout(fleetSize);
  const stand = stands[fleetIndex] ?? stands[0];
  return {
    id: api.id,
    code: api.code,
    createdAt: api.createdAt,
    name: api.name,
    status: PROJECT_STATUS_TO_FLIGHT_STATUS[api.status] ?? 'OnTime',
    priority: api.priority as Priority,
    startDate: api.startDate,
    targetDate: api.targetDate,
    progressPct: api.completionPct,
    eta: api.predictedDeliveryDate,
    // healthScore is DELIVERY HEALTH, which the AI batch owns. It used to be handed to the
    // scene under the name `velocityScore`, which meant execution velocity did not exist:
    // team, skills and experience had no effect on how fast any aircraft moved. Both are
    // carried now, and they are different numbers.
    velocityScore: api.healthScore,
    velocity: api.velocity,
    projectType: api.projectType ? PROJECT_TYPE_LABEL[api.projectType] : null,
    techStack: api.technologies.map((mapping) => ({
      technologyId: mapping.technologyId,
      techSlotId: mapping.technologyId,
    })),
    teamEmployeeIds: api.teamEmployees.map((mapping) => mapping.employeeId),
    aircraftType: pickFromHash(`${api.id}:aircraft`, AIRCRAFT_TYPES),
    parkingSlotPosition: stand.position,
    parkingHeading: stand.heading,
    gate: stand.id,
    projectManager: api.projectManager?.name ?? 'Unassigned',
    businessCriticalityRating: api.businessCriticalityRating,
    businessCapability: api.businessCapability?.name ?? null,
    readiness: api.readiness,
    // Relabelled through the same map as the current status, so a milestone and the
    // header chip can never call the same state by two different names.
    statusHistory: (api.statusHistory ?? []).map((entry) => ({
      status: PROJECT_STATUS_TO_FLIGHT_STATUS[entry.status] ?? 'OnTime',
      note: entry.note,
      changedAt: entry.changedAt,
      changedBy: entry.changedBy?.name ?? null,
    })),
  };
}
