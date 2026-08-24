-- CreateEnum
CREATE TYPE "ProjectType" AS ENUM ('Client Project', 'Company Product');

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "projectType" "ProjectType";

-- CreateIndex
CREATE INDEX "Project_projectType_idx" ON "Project"("projectType");


-- Backfill: the four existing projects, classified explicitly by the product owner rather
-- than defaulted. The column stays nullable so anything created later without a type is
-- visibly "Unclassified" instead of silently asserted to be one or the other.
--
-- NOTE the literals are the @map'd DATABASE values ('Client Project'), not the Prisma
-- member names ('ClientProject'). The generated client will still hand the API the member
-- name on read — that asymmetry is a documented trap and is handled in the frontend adapter.
UPDATE "Project" SET "projectType" = 'Company Product' WHERE "code" = 'PRJ-AI-01';
UPDATE "Project" SET "projectType" = 'Client Project'  WHERE "code" = 'PRJ-PAY-01';
UPDATE "Project" SET "projectType" = 'Client Project'  WHERE "code" = 'PRJ-MOD-01';
UPDATE "Project" SET "projectType" = 'Company Product' WHERE "code" = 'PRJ-DATA-01';
