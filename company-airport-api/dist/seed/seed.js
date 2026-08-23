"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const adapter_pg_1 = require("@prisma/adapter-pg");
const client_1 = require("../generated/prisma/client");
const prisma = new client_1.PrismaClient({
    adapter: new adapter_pg_1.PrismaPg({ connectionString: process.env.DATABASE_URL }),
});
async function main() {
    const capabilities = await Promise.all([
        { name: 'AI & Recommendations', slug: 'ai-recommendations' },
        { name: 'Payments', slug: 'payments' },
        { name: 'Platform Modernization', slug: 'platform-modernization' },
        { name: 'Data & Analytics', slug: 'data-analytics' },
    ].map((c) => prisma.businessCapability.create({ data: c })));
    const [aiCapability, paymentsCapability, modernizationCapability, dataCapability,] = capabilities;
    const employees = await Promise.all([
        {
            name: 'Ava Chen',
            email: 'ava.chen@example.com',
            department: 'Engineering',
            team: 'Platform',
            role: 'Staff Engineer',
            skills: {
                create: [
                    { name: 'TypeScript', proficiency: 5 },
                    { name: 'React', proficiency: 5 },
                    { name: 'WebGL', proficiency: 4 },
                    { name: 'Next.js', proficiency: 4 },
                ],
            },
            experienceYears: 8,
            isAvailableForAssignment: true,
        },
        {
            name: 'Marcus Webb',
            email: 'marcus.webb@example.com',
            department: 'Product',
            team: 'Modernization',
            role: 'Product Manager',
            skills: {
                create: [
                    { name: 'Roadmapping', proficiency: 5 },
                    { name: 'Analytics', proficiency: 4 },
                ],
            },
            experienceYears: 6,
            isAvailableForAssignment: false,
        },
        {
            name: 'Priya Nair',
            email: 'priya.nair@example.com',
            department: 'Engineering',
            team: 'Payments',
            role: 'Senior Backend Engineer',
            skills: {
                create: [
                    { name: 'NestJS', proficiency: 5 },
                    { name: 'PostgreSQL', proficiency: 4 },
                    { name: 'Stripe', proficiency: 4 },
                    { name: 'React', proficiency: 3 },
                    { name: 'HashiCorp Vault', proficiency: 4 },
                    { name: 'GitHub Actions', proficiency: 3 },
                ],
            },
            experienceYears: 5,
            isAvailableForAssignment: true,
        },
        {
            name: 'Daniel Osei',
            email: 'daniel.osei@example.com',
            department: 'DataAi',
            team: 'ML Platform',
            role: 'ML Engineer',
            skills: {
                create: [
                    { name: 'Python / PyTorch', proficiency: 5 },
                    { name: 'MLOps', proficiency: 4 },
                    { name: 'AWS', proficiency: 3 },
                    { name: 'PostgreSQL', proficiency: 3 },
                ],
            },
            experienceYears: 4,
            isAvailableForAssignment: true,
        },
        {
            name: 'Lena Kowalski',
            email: 'lena.kowalski@example.com',
            department: 'Design',
            team: 'Payments',
            role: 'Product Designer',
            skills: {
                create: [
                    { name: 'Figma', proficiency: 5 },
                    { name: 'Design Systems', proficiency: 5 },
                ],
            },
            experienceYears: 7,
            isAvailableForAssignment: false,
        },
        {
            name: 'Tomás Rivera',
            email: 'tomas.rivera@example.com',
            department: 'Operations',
            team: 'Data Platform',
            role: 'DevOps Engineer',
            skills: {
                create: [
                    { name: 'AWS', proficiency: 5 },
                    { name: 'Terraform', proficiency: 5 },
                    { name: 'GitHub Actions', proficiency: 4 },
                    { name: 'PostgreSQL', proficiency: 3 },
                ],
            },
            experienceYears: 9,
            isAvailableForAssignment: true,
        },
        {
            name: 'Sofia Bianchi',
            email: 'sofia.bianchi@example.com',
            department: 'Engineering',
            team: 'Legacy Systems',
            role: 'Software Engineer',
            skills: {
                create: [
                    { name: 'Java', proficiency: 4 },
                    { name: 'Node.js 12 Services', proficiency: 3 },
                    { name: 'Migration', proficiency: 4 },
                ],
            },
            experienceYears: 3,
            isAvailableForAssignment: false,
        },
        {
            name: 'James Okafor',
            email: 'james.okafor@example.com',
            department: 'DataAi',
            team: 'Data Platform',
            role: 'Data Engineer',
            skills: {
                create: [
                    { name: 'SQL', proficiency: 5 },
                    { name: 'Airflow', proficiency: 4 },
                    { name: 'dbt', proficiency: 4 },
                    { name: 'PostgreSQL', proficiency: 4 },
                    { name: 'Next.js', proficiency: 3 },
                    { name: 'NestJS', proficiency: 3 },
                    { name: 'GitHub Actions', proficiency: 3 },
                ],
            },
            experienceYears: 5,
            isAvailableForAssignment: true,
        },
    ].map((e) => prisma.employee.create({ data: e })));
    const [ava, marcus, priya, daniel, lena, tomas, sofia, james] = employees;
    const technologies = await Promise.all([
        {
            name: 'React',
            latestVersion: '19.1.0',
            version: '18.2.0',
            category: 'frontend',
            isModern: true,
            modernizationScore: 0.95,
            healthPct: 96,
            lifecycleState: 'Supported',
            securityRating: 94,
            reliabilityScore: 95,
            modernizationReadiness: 'Ready',
        },
        {
            name: 'Next.js',
            version: '16.3.1',
            category: 'frontend',
            isModern: true,
            modernizationScore: 0.93,
            healthPct: 95,
            lifecycleState: 'Supported',
            securityRating: 92,
            reliabilityScore: 94,
            modernizationReadiness: 'Ready',
        },
        {
            name: 'NestJS',
            version: '20.5.1',
            category: 'backend',
            isModern: true,
            modernizationScore: 0.9,
            healthPct: 93,
            lifecycleState: 'Supported',
            securityRating: 90,
            reliabilityScore: 92,
            modernizationReadiness: 'Ready',
        },
        {
            name: 'Node.js 12 Services',
            eolDate: new Date('2022-04-30'),
            latestVersion: '22.11.0',
            version: '12.22.0',
            category: 'backend',
            isModern: false,
            modernizationScore: 0.3,
            healthPct: 42,
            lifecycleState: 'Deprecated',
            securityRating: 38,
            reliabilityScore: 55,
            modernizationReadiness: 'NeedsUpgrade',
        },
        {
            name: 'PostgreSQL',
            latestVersion: '17.2',
            version: '15.3',
            category: 'database',
            isModern: true,
            modernizationScore: 0.85,
            healthPct: 91,
            lifecycleState: 'Supported',
            securityRating: 88,
            reliabilityScore: 93,
            modernizationReadiness: 'Ready',
        },
        {
            name: 'Python / PyTorch',
            version: '3.11.4',
            category: 'aiMl',
            isModern: true,
            modernizationScore: 0.88,
            healthPct: 90,
            lifecycleState: 'Supported',
            securityRating: 85,
            reliabilityScore: 89,
            modernizationReadiness: 'Ready',
        },
        {
            name: 'AWS',
            version: '2.0',
            category: 'infrastructure',
            isModern: true,
            modernizationScore: 0.87,
            healthPct: 92,
            lifecycleState: 'Supported',
            securityRating: 89,
            reliabilityScore: 96,
            modernizationReadiness: 'Ready',
        },
        {
            name: 'Jenkins',
            eolDate: new Date('2026-10-31'),
            latestVersion: '2.500',
            version: '2.414',
            category: 'devops',
            isModern: false,
            modernizationScore: 0.35,
            healthPct: 48,
            lifecycleState: 'Deprecated',
            securityRating: 45,
            reliabilityScore: 60,
            modernizationReadiness: 'NeedsUpgrade',
        },
        {
            name: 'GitHub Actions',
            version: '2024.1',
            category: 'devops',
            isModern: true,
            modernizationScore: 0.91,
            healthPct: 94,
            lifecycleState: 'Supported',
            securityRating: 91,
            reliabilityScore: 93,
            modernizationReadiness: 'Ready',
        },
        {
            name: 'HashiCorp Vault',
            version: '1.15.2',
            category: 'security',
            isModern: true,
            modernizationScore: 0.86,
            healthPct: 90,
            lifecycleState: 'Supported',
            securityRating: 96,
            reliabilityScore: 90,
            modernizationReadiness: 'Ready',
        },
        {
            name: 'jQuery',
            eolDate: new Date('2021-05-01'),
            latestVersion: '3.7.1',
            version: '2.1.4',
            category: 'frontend',
            isModern: false,
            modernizationScore: 0.2,
            healthPct: 28,
            lifecycleState: 'Deprecated',
            securityRating: 25,
            reliabilityScore: 40,
            modernizationReadiness: 'NeedsUpgrade',
        },
        {
            name: 'PostgreSQL',
            version: '12.4',
            category: 'database',
            isModern: false,
            modernizationScore: 0.34,
            healthPct: 46,
            lifecycleState: 'Deprecated',
            securityRating: 41,
            reliabilityScore: 58,
            modernizationReadiness: 'NeedsUpgrade',
            eolDate: new Date('2024-11-14'),
            latestVersion: '17.2',
        },
    ].map((t) => prisma.technology.create({ data: t })));
    const [react, nextjs, nestjs, nodeLegacy, postgres, pytorch, aws, jenkins, githubActions, vault, jquery, postgresLegacy,] = technologies;
    await prisma.technologyRecommendation.createMany({
        data: [
            {
                currentTechnologyId: nodeLegacy.id,
                recommendedTechnologyId: nestjs.id,
                rationale: 'Migrate off unsupported Node 12 runtime.',
                confidenceScore: 0.82,
            },
            {
                currentTechnologyId: jenkins.id,
                recommendedTechnologyId: githubActions.id,
                rationale: 'Consolidate CI on GitHub Actions.',
                confidenceScore: 0.78,
            },
            {
                currentTechnologyId: jquery.id,
                recommendedTechnologyId: react.id,
                rationale: 'Replace jQuery views with the React component library.',
                confidenceScore: 0.9,
            },
            {
                currentTechnologyId: postgresLegacy.id,
                recommendedTechnologyId: postgres.id,
                rationale: 'Consolidate onto one supported PostgreSQL major version.',
                confidenceScore: 0.88,
            },
        ],
    });
    const projects = [
        {
            code: 'PRJ-AI-01',
            name: 'AI Recommendation Engine',
            status: 'OnTrack',
            priority: 'High',
            startDate: new Date('2026-01-12'),
            targetDate: new Date('2026-09-30'),
            predictedDeliveryDate: new Date('2026-09-20'),
            completionPct: 72,
            healthScore: 1.15,
            businessCriticalityRating: 4,
            projectManagerId: marcus.id,
            businessCapabilityId: aiCapability.id,
            technologyIds: [
                nextjs.id,
                nodeLegacy.id,
                pytorch.id,
                postgres.id,
                aws.id,
            ],
            teamEmployeeIds: [ava.id, daniel.id],
        },
        {
            code: 'PRJ-PAY-01',
            name: 'Payment Gateway',
            status: 'AtRisk',
            priority: 'Critical',
            startDate: new Date('2025-10-01'),
            targetDate: new Date('2026-07-15'),
            predictedDeliveryDate: new Date('2026-07-28'),
            completionPct: 55,
            healthScore: 0.82,
            businessCriticalityRating: 5,
            projectManagerId: priya.id,
            businessCapabilityId: paymentsCapability.id,
            technologyIds: [
                react.id,
                nestjs.id,
                postgres.id,
                vault.id,
                githubActions.id,
            ],
            teamEmployeeIds: [priya.id, lena.id],
        },
        {
            code: 'PRJ-MOD-01',
            name: 'Legacy Migration',
            status: 'Delayed',
            priority: 'Critical',
            startDate: new Date('2025-11-01'),
            targetDate: new Date('2026-06-30'),
            predictedDeliveryDate: new Date('2026-08-15'),
            completionPct: 38,
            healthScore: 0.6,
            businessCriticalityRating: 3,
            projectManagerId: marcus.id,
            businessCapabilityId: modernizationCapability.id,
            technologyIds: [
                jquery.id,
                nodeLegacy.id,
                jenkins.id,
                aws.id,
                postgresLegacy.id,
            ],
            teamEmployeeIds: [marcus.id, sofia.id],
        },
        {
            code: 'PRJ-DATA-01',
            name: 'Data Analytics Platform',
            status: 'OnTrack',
            priority: 'Medium',
            startDate: new Date('2026-02-01'),
            targetDate: new Date('2026-10-15'),
            predictedDeliveryDate: new Date('2026-10-05'),
            completionPct: 68,
            healthScore: 1.02,
            businessCriticalityRating: 3,
            projectManagerId: tomas.id,
            businessCapabilityId: dataCapability.id,
            technologyIds: [
                nextjs.id,
                nestjs.id,
                postgres.id,
                aws.id,
                githubActions.id,
            ],
            teamEmployeeIds: [tomas.id, james.id],
        },
    ];
    const createdProjects = {};
    for (const { technologyIds, teamEmployeeIds, ...data } of projects) {
        const project = await prisma.project.create({ data });
        createdProjects[data.code] = project.id;
        await prisma.projectStatusHistory.create({
            data: {
                projectId: project.id,
                status: data.status,
                note: 'Initial status on project creation.',
            },
        });
        await prisma.projectTechnology.createMany({
            data: technologyIds.map((technologyId) => ({
                projectId: project.id,
                technologyId,
            })),
        });
        await prisma.projectEmployee.createMany({
            data: teamEmployeeIds.map((employeeId) => ({
                projectId: project.id,
                employeeId,
            })),
        });
    }
    const features = [
        {
            name: 'Fingerprint Authentication',
            slug: 'fingerprint-authentication',
            description: 'Biometric login flow with device-key fallback, already through security review.',
            reusabilityStatus: 'ReadyForReuse',
            projectCode: 'PRJ-PAY-01',
            ownerEmployeeId: priya.id,
            docUrl: 'https://wiki.example.com/payments/fingerprint-auth',
            technologyIds: [react.id, nestjs.id, vault.id],
        },
        {
            name: 'Idempotent Payment Retry',
            slug: 'idempotent-payment-retry',
            description: 'Exactly-once retry wrapper for third-party payment calls, with a replay ledger.',
            reusabilityStatus: 'ReadyForReuse',
            projectCode: 'PRJ-PAY-01',
            ownerEmployeeId: priya.id,
            docUrl: 'https://wiki.example.com/payments/idempotent-retry',
            technologyIds: [nestjs.id, postgres.id],
        },
        {
            name: 'Recommendation Feedback Loop',
            slug: 'recommendation-feedback-loop',
            description: 'Captures accept/reject signals and feeds them back into model retraining.',
            reusabilityStatus: 'NeedsAdaptation',
            projectCode: 'PRJ-AI-01',
            ownerEmployeeId: daniel.id,
            docUrl: 'https://wiki.example.com/ai/feedback-loop',
            technologyIds: [pytorch.id, postgres.id],
        },
        {
            name: 'Model Drift Monitor',
            slug: 'model-drift-monitor',
            description: 'Scheduled job comparing live inference distributions against the training baseline.',
            reusabilityStatus: 'ReadyForReuse',
            projectCode: 'PRJ-AI-01',
            ownerEmployeeId: daniel.id,
            docUrl: 'https://wiki.example.com/ai/drift-monitor',
            technologyIds: [pytorch.id, aws.id],
        },
        {
            name: 'Incremental Data Sync',
            slug: 'incremental-data-sync',
            description: 'Change-data-capture pipeline moving warehouse deltas without full reloads.',
            reusabilityStatus: 'ReadyForReuse',
            projectCode: 'PRJ-DATA-01',
            ownerEmployeeId: james.id,
            docUrl: 'https://wiki.example.com/data/incremental-sync',
            technologyIds: [postgres.id, aws.id, githubActions.id],
        },
        {
            name: 'Self-Service Report Builder',
            slug: 'self-service-report-builder',
            description: 'Drag-and-drop report composer over the shared semantic layer.',
            reusabilityStatus: 'NeedsAdaptation',
            projectCode: 'PRJ-DATA-01',
            ownerEmployeeId: tomas.id,
            docUrl: 'https://wiki.example.com/data/report-builder',
            technologyIds: [nextjs.id, nestjs.id],
        },
        {
            name: 'Legacy Session Bridge',
            slug: 'legacy-session-bridge',
            description: 'Translates legacy cookie sessions to JWT so old and new stacks run side by side.',
            reusabilityStatus: 'Internal',
            projectCode: 'PRJ-MOD-01',
            ownerEmployeeId: sofia.id,
            technologyIds: [jquery.id, nodeLegacy.id],
        },
        {
            name: 'Batch Migration Runner',
            slug: 'batch-migration-runner',
            description: 'Resumable, checkpointed runner for large table migrations with dry-run mode.',
            reusabilityStatus: 'ReadyForReuse',
            projectCode: 'PRJ-MOD-01',
            ownerEmployeeId: sofia.id,
            docUrl: 'https://wiki.example.com/modernization/batch-runner',
            technologyIds: [postgresLegacy.id, jenkins.id],
        },
    ];
    for (const { projectCode, technologyIds, ...data } of features) {
        const feature = await prisma.feature.create({
            data: { ...data, projectId: createdProjects[projectCode] },
        });
        await prisma.featureTechnology.createMany({
            data: technologyIds.map((technologyId) => ({
                featureId: feature.id,
                technologyId,
            })),
        });
    }
    const velocityDefinition = await prisma.metricDefinition.create({
        data: {
            key: 'avg_delivery_velocity',
            displayName: 'Avg Delivery Velocity',
            unit: 'pts/wk',
        },
    });
    const onTimeDefinition = await prisma.metricDefinition.create({
        data: {
            key: 'on_time_delivery_rate',
            displayName: 'On-Time Delivery Rate',
            unit: '%',
        },
    });
    await prisma.metricValue.createMany({
        data: [
            {
                metricDefinitionId: velocityDefinition.id,
                recordedAt: new Date('2026-08-01'),
                value: 8.4,
            },
            {
                metricDefinitionId: velocityDefinition.id,
                recordedAt: new Date('2026-08-15'),
                value: 9.1,
            },
            {
                metricDefinitionId: onTimeDefinition.id,
                recordedAt: new Date('2026-08-01'),
                value: 72,
            },
            {
                metricDefinitionId: onTimeDefinition.id,
                recordedAt: new Date('2026-08-15'),
                value: 68,
            },
        ],
    });
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
});
//# sourceMappingURL=seed.js.map