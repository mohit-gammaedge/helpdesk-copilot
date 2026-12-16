/*
  Warnings:

  - You are about to drop the column `userId` on the `ai_runs` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "ai_runs" DROP CONSTRAINT "ai_runs_userId_fkey";

-- AlterTable
ALTER TABLE "ai_runs" DROP COLUMN "userId";
