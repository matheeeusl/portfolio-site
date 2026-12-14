-- DropForeignKey
ALTER TABLE "Account" DROP CONSTRAINT "Account_userId_fkey";

-- DropForeignKey
ALTER TABLE "Session" DROP CONSTRAINT "Session_userId_fkey";

-- Old Page Views (raw path and user agent, bots and dev noise included)
-- are not migrated: decided in #30, Q27.
DELETE FROM "PageView";

-- AlterTable
ALTER TABLE "PageView" DROP COLUMN "path",
DROP COLUMN "userAgent",
ADD COLUMN     "visitId" TEXT NOT NULL,
ALTER COLUMN "createdAt" DROP DEFAULT;

-- DropTable
DROP TABLE "Account";

-- DropTable
DROP TABLE "Session";

-- DropTable
DROP TABLE "User";

-- DropTable
DROP TABLE "VerificationToken";

-- CreateTable
CREATE TABLE "Visit" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "deviceClass" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Visit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BotViewDay" (
    "day" DATE NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "BotViewDay_pkey" PRIMARY KEY ("day")
);

-- CreateIndex
CREATE INDEX "Visit_startedAt_idx" ON "Visit"("startedAt");

-- CreateIndex
CREATE INDEX "PageView_visitId_idx" ON "PageView"("visitId");

-- AddForeignKey
ALTER TABLE "PageView" ADD CONSTRAINT "PageView_visitId_fkey" FOREIGN KEY ("visitId") REFERENCES "Visit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

