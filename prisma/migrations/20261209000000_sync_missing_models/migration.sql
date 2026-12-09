-- Idempotent synchronization migration for models already present in prisma/schema.prisma
-- (OrderStatus, UserRole, orders, users, accounts, sessions, verification_tokens,
-- password_reset_tokens, giveaway_entries). Safe to apply on existing databases without data loss.

DO $$ BEGIN
  CREATE TYPE "OrderStatus" AS ENUM ('INQUIRY', 'PENDING_PAYMENT', 'CONFIRMED', 'NOT_COMPLETED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "UserRole" AS ENUM ('CUSTOMER', 'ADMIN');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "users" (
  "id" TEXT NOT NULL,
  "name" VARCHAR(160),
  "email" VARCHAR(200) NOT NULL,
  "emailVerified" TIMESTAMP(3),
  "image" TEXT,
  "passwordHash" TEXT,
  "passwordChangedAt" TIMESTAMP(3),
  "role" "UserRole" NOT NULL DEFAULT 'CUSTOMER',
  "phone" VARCHAR(60) NOT NULL DEFAULT '',
  "department" VARCHAR(80) NOT NULL DEFAULT '',
  "locality" VARCHAR(120) NOT NULL DEFAULT '',
  "address" TEXT NOT NULL DEFAULT '',
  "docCi" VARCHAR(40) NOT NULL DEFAULT '',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");

CREATE TABLE IF NOT EXISTS "orders" (
  "id" TEXT NOT NULL,
  "orderCode" VARCHAR(40) NOT NULL,
  "status" "OrderStatus" NOT NULL DEFAULT 'INQUIRY',
  "userId" TEXT,
  "buyerName" VARCHAR(160) NOT NULL DEFAULT '',
  "buyerEmail" VARCHAR(200) NOT NULL DEFAULT '',
  "buyerPhone" VARCHAR(60) NOT NULL DEFAULT '',
  "department" VARCHAR(80) NOT NULL DEFAULT '',
  "locality" VARCHAR(120) NOT NULL DEFAULT '',
  "address" TEXT NOT NULL DEFAULT '',
  "docCi" VARCHAR(40) NOT NULL DEFAULT '',
  "shippingMethod" VARCHAR(60) NOT NULL DEFAULT '',
  "paymentMethod" VARCHAR(60) NOT NULL DEFAULT '',
  "notes" TEXT NOT NULL DEFAULT '',
  "totalUyu" INTEGER NOT NULL DEFAULT 0,
  "items" JSONB NOT NULL DEFAULT '[]',
  "zernioVisitorId" VARCHAR(120),
  "zernioEventId" VARCHAR(120),
  "pendingPaymentAt" TIMESTAMP(3),
  "confirmedAt" TIMESTAMP(3),
  "notCompletedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "orders_orderCode_key" ON "orders"("orderCode");
CREATE INDEX IF NOT EXISTS "orders_status_createdAt_idx" ON "orders"("status", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "orders_buyerEmail_idx" ON "orders"("buyerEmail");
CREATE INDEX IF NOT EXISTS "orders_userId_idx" ON "orders"("userId");

DO $$ BEGIN
  ALTER TABLE "orders"
    ADD CONSTRAINT "orders_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "accounts" (
  "userId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "providerAccountId" TEXT NOT NULL,
  "refresh_token" TEXT,
  "access_token" TEXT,
  "expires_at" INTEGER,
  "token_type" TEXT,
  "scope" TEXT,
  "id_token" TEXT,
  "session_state" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "accounts_pkey" PRIMARY KEY ("provider", "providerAccountId")
);

DO $$ BEGIN
  ALTER TABLE "accounts"
    ADD CONSTRAINT "accounts_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "sessions" (
  "sessionToken" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "expires" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "sessions_sessionToken_key" ON "sessions"("sessionToken");

DO $$ BEGIN
  ALTER TABLE "sessions"
    ADD CONSTRAINT "sessions_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "verification_tokens" (
  "identifier" TEXT NOT NULL,
  "token" TEXT NOT NULL,
  "expires" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "verification_tokens_pkey" PRIMARY KEY ("identifier", "token")
);

CREATE TABLE IF NOT EXISTS "password_reset_tokens" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "expires" TIMESTAMP(3) NOT NULL,
  "usedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "password_reset_tokens_tokenHash_key" ON "password_reset_tokens"("tokenHash");
CREATE INDEX IF NOT EXISTS "password_reset_tokens_userId_idx" ON "password_reset_tokens"("userId");

DO $$ BEGIN
  ALTER TABLE "password_reset_tokens"
    ADD CONSTRAINT "password_reset_tokens_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "giveaway_entries" (
  "id" TEXT NOT NULL,
  "campaignSlug" VARCHAR(80) NOT NULL DEFAULT 'sorteo-goltex-2026',
  "nombre" VARCHAR(160) NOT NULL,
  "email" VARCHAR(200) NOT NULL,
  "whatsapp" VARCHAR(60) NOT NULL,
  "favorito" VARCHAR(160),
  "referralCode" VARCHAR(24) NOT NULL,
  "referredByCode" VARCHAR(24),
  "ipHash" VARCHAR(64),
  "utmSource" VARCHAR(80),
  "utmMedium" VARCHAR(80),
  "utmCampaign" VARCHAR(80),
  "utmContent" VARCHAR(80),
  "mayor18" BOOLEAN NOT NULL DEFAULT false,
  "consentimiento" BOOLEAN NOT NULL DEFAULT false,
  "consentAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "giveaway_entries_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "giveaway_entries_referralCode_key" ON "giveaway_entries"("referralCode");
CREATE UNIQUE INDEX IF NOT EXISTS "giveaway_entries_campaignSlug_email_key" ON "giveaway_entries"("campaignSlug", "email");
CREATE INDEX IF NOT EXISTS "giveaway_entries_campaignSlug_createdAt_idx" ON "giveaway_entries"("campaignSlug", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "giveaway_entries_referredByCode_idx" ON "giveaway_entries"("referredByCode");
