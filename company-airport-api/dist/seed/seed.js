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
            skills: ['TypeScript', 'React', 'WebGL'],
            experienceYears: 8,
            isAvailableForAssignment: true,
        },
        {
            name: 'Marcus Webb',
            email: 'marcus.webb@example.com',
            department: 'Product',
            team: 'Modernization',
            role: 'Product Manager',
            skills: ['Roadmapping', 'Analytics'],
            experienceYears: 6,
            isAvailableForAssignment: false,
        },
        {
            name: 'Priya Nair',
            email: 'priya.nair@example.com',
            department: 'Engineering',
            team: 'Payments',
            role: 'Senior Backend Engineer',
            skills: ['NestJS', 'PostgreSQL', 'Stripe'],
            experienceYears: 5,
            isAvailableForAssignment: true,
        },
        {
            name: 'Daniel Osei',
            email: 'daniel.osei@example.com',
            department: 'DataAi',
            team: 'ML Platform',
            role: 'ML Engineer',
            skills: ['Python', 'PyTorch', 'MLOps'],
            experienceYears: 4,
            isAvailableForAssignment: true,
        },
        {
            name: 'Lena Kowalski',
            email: 'lena.kowalski@example.com',
            department: 'Design',
            team: 'Payments',
            role: 'Product Designer',
            skills: ['Figma', 'Design Systems'],
            experienceYears: 7,
            isAvailableForAssignment: false,
        },
        {
            name: 'Tomás Rivera',
            email: 'tomas.rivera@example.com',
            department: 'Operations',
            team: 'Data Platform',
            role: 'DevOps Engineer',
            skills: ['AWS', 'Terraform', 'CI/CD'],
            experienceYears: 9,
            isAvailableForAssignment: true,
        },
        {
            name: 'Sofia Bianchi',
            email: 'sofia.bianchi@example.com',
            department: 'Engineering',
            team: 'Legacy Systems',
            role: 'Software Engineer',
            skills: ['Java', 'Node.js', 'Migration'],
            experienceYears: 3,
            isAvailableForAssignment: false,
        },
        {
            name: 'James Okafor',
            email: 'james.okafor@example.com',
            department: 'DataAi',
            team: 'Data Platform',
            role: 'Data Engineer',
            skills: ['SQL', 'Airflow', 'dbt'],
            experienceYears: 5,
            isAvailableForAssignment: true,
        },
    ].map((e) => prisma.employee.create({ data: e })));
    const [ava, marcus, priya, daniel, lena, tomas, sofia, james] = employees;
    const technologies = await Promise.all([
        {
            name: 'React',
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
    ].map((t) => prisma.technology.create({ data: t })));
    const [react, nextjs, nestjs, nodeLegacy, postgres, pytorch, aws, jenkins, githubActions, vault, jquery,] = technologies;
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
            technologyIds: [jquery.id, nodeLegacy.id, jenkins.id, aws.id],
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
    for (const { technologyIds, teamEmployeeIds, ...data } of projects) {
        const project = await prisma.project.create({ data });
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