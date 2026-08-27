/**
 * The uploaded workbook's shape — the single source of truth for the file format.
 *
 * These row types mirror what `prisma/schema.prisma` used to declare, field for field and
 * name for name. That is deliberate: a spreadsheet whose columns match the domain model
 * needs no translation table, and anyone who exported the old database recognises every
 * column. `SHEETS` below is read by BOTH the parser and the validator, so a column cannot
 * be required in one and forgotten by the other.
 *
 * Vocabulary note. Enum cells carry the Prisma MEMBER name (`DataAi`, `aiMl`,
 * `ClientProject`, `NeedsUpgrade`, `ReadyForReuse`) because that is what the old API put on
 * the wire and what `lib/api/adapters.ts` relabels for display. A hand-authored sheet will
 * very reasonably contain the display string instead, so the validator accepts BOTH and
 * normalizes to the member name — see ENUM_ALIASES.
 */

// ── Enum vocabularies ───────────────────────────────────────────────────────

export const DEPARTMENTS = [
  'Engineering', 'Product', 'Design', 'DataAi', 'Operations', 'Sales', 'Executive',
] as const;
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'] as const;
export const PROJECT_STATUSES = [
  'Planning', 'OnTrack', 'AtRisk', 'Delayed', 'Active', 'Delivered',
] as const;
export const PROJECT_TYPES = ['ClientProject', 'CompanyProduct'] as const;
export const TECH_CATEGORIES = [
  'frontend', 'backend', 'database', 'infrastructure', 'aiMl', 'devops', 'security',
] as const;
export const LIFECYCLE_STATES = ['Supported', 'Deprecated'] as const;
export const MODERNIZATION_READINESS = ['Ready', 'NeedsUpgrade'] as const;
export const FEATURE_REUSABILITY = [
  'ReadyForReuse', 'NeedsAdaptation', 'Internal',
] as const;

export type DepartmentValue = (typeof DEPARTMENTS)[number];
export type PriorityValue = (typeof PRIORITIES)[number];
export type ProjectStatusValue = (typeof PROJECT_STATUSES)[number];
export type ProjectTypeValue = (typeof PROJECT_TYPES)[number];
export type TechCategoryValue = (typeof TECH_CATEGORIES)[number];
export type LifecycleStateValue = (typeof LIFECYCLE_STATES)[number];
export type ModernizationReadinessValue = (typeof MODERNIZATION_READINESS)[number];
export type FeatureReusabilityValue = (typeof FEATURE_REUSABILITY)[number];

/**
 * Every spelling of an enum value the importer will accept, mapped to the canonical member
 * name. Keys are lowercased and stripped of punctuation, so "Data/AI", "data ai" and
 * "DataAi" all land on `DataAi`. The old database stored the left-hand display strings
 * (Prisma's `@map`), so a CSV exported straight out of Postgres imports cleanly too.
 */
export const ENUM_ALIASES: Record<string, string> = {
  dataai: 'DataAi',
  aiml: 'aiMl',
  clientproject: 'ClientProject',
  companyproduct: 'CompanyProduct',
  needsupgrade: 'NeedsUpgrade',
  readyforreuse: 'ReadyForReuse',
  needsadaptation: 'NeedsAdaptation',
  ontrack: 'OnTrack',
  atrisk: 'AtRisk',
};

// ── Row types ───────────────────────────────────────────────────────────────

export interface BusinessCapabilityRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface EmployeeRow {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  department: DepartmentValue;
  team: string;
  role: string;
  experienceYears: number;
  isAvailableForAssignment: boolean;
  deletedAt: string | null;
  /** Not load-bearing for employees, but kept so a round trip is lossless. */
  createdAt: string;
}

export interface EmployeeSkillRow {
  employeeId: string;
  name: string;
  /** 1..5. */
  proficiency: number;
}

export interface TechnologyRow {
  id: string;
  name: string;
  version: string;
  category: TechCategoryValue;
  logoUrl: string | null;
  isModern: boolean;
  healthPct: number;
  lifecycleState: LifecycleStateValue;
  securityRating: number;
  reliabilityScore: number;
  modernizationReadiness: ModernizationReadinessValue;
  eolDate: string | null;
  latestVersion: string | null;
  deletedAt: string | null;
}

export interface ProjectRow {
  id: string;
  code: string;
  name: string;
  description: string | null;
  status: ProjectStatusValue;
  priority: PriorityValue;
  projectType: ProjectTypeValue | null;
  startDate: string;
  targetDate: string;
  actualDeliveryDate: string | null;
  completionPct: number;
  businessCriticalityRating: number;
  projectManagerId: string | null;
  businessCapabilityId: string | null;
  deletedAt: string | null;
  /**
   * LOAD-BEARING. Stands, liveries and departure-board rows are allocated by fleet INDEX,
   * and the index comes from sorting on this (id as tiebreak) — see lib/api/client.ts and
   * lib/three/gateLayout.ts. When a sheet omits it the validator synthesizes one from the
   * row's position so ordering stays stable and new projects still append.
   */
  createdAt: string;
}

export interface ProjectTechnologyRow {
  projectId: string;
  technologyId: string;
}

export interface ProjectEmployeeRow {
  projectId: string;
  employeeId: string;
  roleOnProject: string | null;
  assignedAt: string;
  /** Null means still staffed. The row survives an unassignment on purpose. */
  unassignedAt: string | null;
}

export interface ProjectStatusHistoryRow {
  id: string;
  projectId: string;
  status: ProjectStatusValue;
  note: string | null;
  changedAt: string;
  changedById: string | null;
}

export interface FeatureRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  docUrl: string | null;
  reusabilityStatus: FeatureReusabilityValue;
  projectId: string;
  ownerEmployeeId: string | null;
  deletedAt: string | null;
}

export interface FeatureTechnologyRow {
  featureId: string;
  technologyId: string;
}

/** The whole workbook, normalized. This is what the app runs on. */
export interface Dataset {
  businessCapabilities: BusinessCapabilityRow[];
  employees: EmployeeRow[];
  employeeSkills: EmployeeSkillRow[];
  technologies: TechnologyRow[];
  projects: ProjectRow[];
  projectTechnologies: ProjectTechnologyRow[];
  projectEmployees: ProjectEmployeeRow[];
  projectStatusHistory: ProjectStatusHistoryRow[];
  features: FeatureRow[];
  featureTechnologies: FeatureTechnologyRow[];
}

export function emptyDataset(): Dataset {
  return {
    businessCapabilities: [],
    employees: [],
    employeeSkills: [],
    technologies: [],
    projects: [],
    projectTechnologies: [],
    projectEmployees: [],
    projectStatusHistory: [],
    features: [],
    featureTechnologies: [],
  };
}

// ── The sheet specification ─────────────────────────────────────────────────

export type ColumnKind =
  | 'id'        // non-empty string, used as a primary key
  | 'string'    // non-empty string
  | 'text'      // string, may be empty -> null
  | 'int'
  | 'float'
  | 'bool'
  | 'date'      // required date
  | 'dateOrNull'
  | 'enum';

export interface ColumnSpec {
  name: string;
  kind: ColumnKind;
  /** False for columns the importer may synthesize or default. */
  required?: boolean;
  /** For `enum`: the permitted canonical values. */
  values?: readonly string[];
  /** For numbers: inclusive bounds. */
  min?: number;
  max?: number;
  /** Sheet key this column points at, for the relationship pass. */
  references?: SheetKey;
  /** A reference that may legitimately be blank. */
  nullable?: boolean;
}

export type SheetKey = keyof Dataset;

export interface SheetSpec {
  /** The worksheet name, and the CSV file's base name. */
  sheet: string;
  key: SheetKey;
  /** Which columns form this table's identity, for duplicate detection. */
  primaryKey: string[];
  columns: ColumnSpec[];
  /** A sheet the app can run without. */
  optional?: boolean;
}

export const SHEETS: readonly SheetSpec[] = [
  {
    sheet: 'business_capabilities',
    key: 'businessCapabilities',
    primaryKey: ['id'],
    columns: [
      { name: 'id', kind: 'id', required: true },
      { name: 'name', kind: 'string', required: true },
      { name: 'slug', kind: 'string', required: true },
      { name: 'description', kind: 'text' },
    ],
  },
  {
    sheet: 'employees',
    key: 'employees',
    primaryKey: ['id'],
    columns: [
      { name: 'id', kind: 'id', required: true },
      { name: 'name', kind: 'string', required: true },
      { name: 'email', kind: 'string', required: true },
      { name: 'avatarUrl', kind: 'text' },
      { name: 'department', kind: 'enum', required: true, values: DEPARTMENTS },
      { name: 'team', kind: 'string', required: true },
      { name: 'role', kind: 'string', required: true },
      { name: 'experienceYears', kind: 'int', required: true, min: 0, max: 60 },
      { name: 'isAvailableForAssignment', kind: 'bool' },
      { name: 'deletedAt', kind: 'dateOrNull' },
      { name: 'createdAt', kind: 'dateOrNull' },
    ],
  },
  {
    sheet: 'employee_skills',
    key: 'employeeSkills',
    primaryKey: ['employeeId', 'name'],
    columns: [
      { name: 'employeeId', kind: 'id', required: true, references: 'employees' },
      { name: 'name', kind: 'string', required: true },
      { name: 'proficiency', kind: 'int', required: true, min: 1, max: 5 },
    ],
  },
  {
    sheet: 'technologies',
    key: 'technologies',
    primaryKey: ['id'],
    columns: [
      { name: 'id', kind: 'id', required: true },
      { name: 'name', kind: 'string', required: true },
      { name: 'version', kind: 'string', required: true },
      { name: 'category', kind: 'enum', required: true, values: TECH_CATEGORIES },
      { name: 'logoUrl', kind: 'text' },
      { name: 'isModern', kind: 'bool' },
      { name: 'healthPct', kind: 'float', required: true, min: 0, max: 100 },
      { name: 'lifecycleState', kind: 'enum', required: true, values: LIFECYCLE_STATES },
      { name: 'securityRating', kind: 'float', required: true, min: 0, max: 100 },
      { name: 'reliabilityScore', kind: 'float', required: true, min: 0, max: 100 },
      {
        name: 'modernizationReadiness',
        kind: 'enum',
        required: true,
        values: MODERNIZATION_READINESS,
      },
      { name: 'eolDate', kind: 'dateOrNull' },
      { name: 'latestVersion', kind: 'text' },
      { name: 'deletedAt', kind: 'dateOrNull' },
    ],
  },
  {
    sheet: 'projects',
    key: 'projects',
    primaryKey: ['id'],
    columns: [
      { name: 'id', kind: 'id', required: true },
      { name: 'code', kind: 'string', required: true },
      { name: 'name', kind: 'string', required: true },
      { name: 'description', kind: 'text' },
      { name: 'status', kind: 'enum', required: true, values: PROJECT_STATUSES },
      { name: 'priority', kind: 'enum', required: true, values: PRIORITIES },
      { name: 'projectType', kind: 'enum', values: PROJECT_TYPES },
      { name: 'startDate', kind: 'date', required: true },
      { name: 'targetDate', kind: 'date', required: true },
      { name: 'actualDeliveryDate', kind: 'dateOrNull' },
      { name: 'completionPct', kind: 'float', required: true, min: 0, max: 100 },
      { name: 'businessCriticalityRating', kind: 'int', required: true, min: 1, max: 5 },
      {
        name: 'projectManagerId',
        kind: 'id',
        references: 'employees',
        nullable: true,
      },
      {
        name: 'businessCapabilityId',
        kind: 'id',
        references: 'businessCapabilities',
        nullable: true,
      },
      { name: 'deletedAt', kind: 'dateOrNull' },
      { name: 'createdAt', kind: 'dateOrNull' },
    ],
  },
  {
    sheet: 'project_technologies',
    key: 'projectTechnologies',
    primaryKey: ['projectId', 'technologyId'],
    columns: [
      { name: 'projectId', kind: 'id', required: true, references: 'projects' },
      { name: 'technologyId', kind: 'id', required: true, references: 'technologies' },
    ],
  },
  {
    sheet: 'project_employees',
    key: 'projectEmployees',
    primaryKey: ['projectId', 'employeeId'],
    columns: [
      { name: 'projectId', kind: 'id', required: true, references: 'projects' },
      { name: 'employeeId', kind: 'id', required: true, references: 'employees' },
      { name: 'roleOnProject', kind: 'text' },
      { name: 'assignedAt', kind: 'dateOrNull' },
      { name: 'unassignedAt', kind: 'dateOrNull' },
    ],
  },
  {
    sheet: 'project_status_history',
    key: 'projectStatusHistory',
    primaryKey: ['id'],
    columns: [
      { name: 'id', kind: 'id' },
      { name: 'projectId', kind: 'id', required: true, references: 'projects' },
      { name: 'status', kind: 'enum', required: true, values: PROJECT_STATUSES },
      { name: 'note', kind: 'text' },
      { name: 'changedAt', kind: 'dateOrNull' },
      { name: 'changedById', kind: 'id', references: 'employees', nullable: true },
    ],
  },
  {
    sheet: 'features',
    key: 'features',
    primaryKey: ['id'],
    optional: true,
    columns: [
      { name: 'id', kind: 'id', required: true },
      { name: 'name', kind: 'string', required: true },
      { name: 'slug', kind: 'string', required: true },
      { name: 'description', kind: 'text' },
      { name: 'docUrl', kind: 'text' },
      {
        name: 'reusabilityStatus',
        kind: 'enum',
        required: true,
        values: FEATURE_REUSABILITY,
      },
      { name: 'projectId', kind: 'id', required: true, references: 'projects' },
      {
        name: 'ownerEmployeeId',
        kind: 'id',
        references: 'employees',
        nullable: true,
      },
      { name: 'deletedAt', kind: 'dateOrNull' },
    ],
  },
  {
    sheet: 'feature_technologies',
    key: 'featureTechnologies',
    primaryKey: ['featureId', 'technologyId'],
    optional: true,
    columns: [
      { name: 'featureId', kind: 'id', required: true, references: 'features' },
      { name: 'technologyId', kind: 'id', required: true, references: 'technologies' },
    ],
  },
];

export const SHEET_BY_KEY: Record<SheetKey, SheetSpec> = Object.fromEntries(
  SHEETS.map((spec) => [spec.key, spec]),
) as Record<SheetKey, SheetSpec>;
