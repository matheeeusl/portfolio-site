-- CreateTable
CREATE TABLE "Click" (
    "id" TEXT NOT NULL,
    "visitId" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Click_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Click_visitId_idx" ON "Click"("visitId");

-- AddForeignKey
ALTER TABLE "Click" ADD CONSTRAINT "Click_visitId_fkey" FOREIGN KEY ("visitId") REFERENCES "Visit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

