-- AlterTable: every Visit so far was on the Owner's Site (#52).
ALTER TABLE "Visit" ADD COLUMN "site" TEXT NOT NULL DEFAULT 'matheus';

-- From now on each new Visit names its own Site.
ALTER TABLE "Visit" ALTER COLUMN "site" DROP DEFAULT;

-- CreateIndex
CREATE INDEX "Visit_site_startedAt_idx" ON "Visit"("site", "startedAt");
