/*
  Warnings:

  - You are about to drop the column `jobsCompleted` on the `Mechanic` table. All the data in the column will be lost.
  - You are about to drop the column `rating` on the `Mechanic` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Mechanic" DROP COLUMN "jobsCompleted",
DROP COLUMN "rating",
ALTER COLUMN "workingTime" DROP NOT NULL,
ALTER COLUMN "contactNumber" DROP NOT NULL,
ALTER COLUMN "experience" DROP NOT NULL;
