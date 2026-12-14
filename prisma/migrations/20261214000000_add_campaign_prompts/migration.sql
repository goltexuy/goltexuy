-- CreateTable
CREATE TABLE "campaign_prompts" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "category" VARCHAR(60) NOT NULL DEFAULT 'producto-3d',
    "aspectRatio" VARCHAR(20) NOT NULL DEFAULT '4:5',
    "platform" VARCHAR(80) NOT NULL DEFAULT 'Instagram Post',
    "promptText" TEXT NOT NULL,
    "negativeNotes" TEXT NOT NULL DEFAULT '',
    "referenceImages" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaign_prompts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "campaign_prompts_category_active_idx" ON "campaign_prompts"("category", "active");

-- CreateIndex
CREATE INDEX "campaign_prompts_createdAt_idx" ON "campaign_prompts"("createdAt" DESC);
