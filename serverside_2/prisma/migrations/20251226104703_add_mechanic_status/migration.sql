-- CreateEnum
CREATE TYPE "MechanicStatus" AS ENUM ('AVAILABLE', 'BUSY', 'OFFLINE');

-- AlterTable
ALTER TABLE "Mechanic" ADD COLUMN     "status" "MechanicStatus" NOT NULL DEFAULT 'AVAILABLE';
