/*
  Warnings:

  - You are about to drop the column `ai_category` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `ai_priority` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `ai_sentiment` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `ai_summary` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `triage_status` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "tickets" ADD COLUMN     "ai_category" "Category",
ADD COLUMN     "ai_priority" "Priority",
ADD COLUMN     "ai_sentiment" "Sentiment",
ADD COLUMN     "ai_summary" TEXT,
ADD COLUMN     "triage_status" "TriageStatus" NOT NULL DEFAULT 'pending';

-- AlterTable
ALTER TABLE "users" DROP COLUMN "ai_category",
DROP COLUMN "ai_priority",
DROP COLUMN "ai_sentiment",
DROP COLUMN "ai_summary",
DROP COLUMN "triage_status";
