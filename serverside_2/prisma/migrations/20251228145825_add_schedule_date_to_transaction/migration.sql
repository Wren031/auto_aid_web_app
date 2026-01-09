/*
  Warnings:

  - You are about to drop the column `requestDate` on the `Transaction` table. All the data in the column will be lost.
  - Made the column `description` on table `Transaction` required. This step will fail if there are existing NULL values in that column.
  - Made the column `lat` on table `Transaction` required. This step will fail if there are existing NULL values in that column.
  - Made the column `lng` on table `Transaction` required. This step will fail if there are existing NULL values in that column.
  - Made the column `car` on table `Transaction` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Transaction" DROP COLUMN "requestDate",
ADD COLUMN     "scheduleDate" TIMESTAMP(3),
ALTER COLUMN "description" SET NOT NULL,
ALTER COLUMN "lat" SET NOT NULL,
ALTER COLUMN "lng" SET NOT NULL,
ALTER COLUMN "car" SET NOT NULL;
