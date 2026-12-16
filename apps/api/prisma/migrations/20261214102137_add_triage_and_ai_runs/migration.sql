-- CreateEnum
CREATE TYPE "TriageStatus" AS ENUM ('pending', 'done', 'triage_failed');

-- CreateEnum
CREATE TYPE "Sentiment" AS ENUM ('positive', 'neutral', 'negative');

-- CreateEnum
CREATE TYPE "AiRunKind" AS ENUM ('triage', 'draft', 'embed');

-- CreateEnum
CREATE TYPE "AiRunStatus" AS ENUM ('success', 'failed');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "ai_category" "Category",
ADD COLUMN     "ai_priority" "Priority",
ADD COLUMN     "ai_sentiment" "Sentiment",
ADD COLUMN     "ai_summary" TEXT,
ADD COLUMN     "triage_status" "TriageStatus" NOT NULL DEFAULT 'pending';

-- CreateTable
CREATE TABLE "ai_runs" (
    "id" TEXT NOT NULL,
    "ticket_id" TEXT,
    "kind" "AiRunKind" NOT NULL,
    "model" TEXT NOT NULL,
    "prompt_version" TEXT NOT NULL,
    "input_tokens" INTEGER NOT NULL DEFAULT 0,
    "output_tokens" INTEGER NOT NULL DEFAULT 0,
    "latency_ms" INTEGER NOT NULL DEFAULT 0,
    "cache_hit" BOOLEAN NOT NULL DEFAULT false,
    "status" "AiRunStatus" NOT NULL,
    "error" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT,

    CONSTRAINT "ai_runs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ai_runs_ticket_id_idx" ON "ai_runs"("ticket_id");

-- CreateIndex
CREATE INDEX "ai_runs_created_at_idx" ON "ai_runs"("created_at");

-- AddForeignKey
ALTER TABLE "ai_runs" ADD CONSTRAINT "ai_runs_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_runs" ADD CONSTRAINT "ai_runs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
