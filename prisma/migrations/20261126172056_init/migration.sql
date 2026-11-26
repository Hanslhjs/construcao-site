-- CreateTable
CREATE TABLE "users" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'EDITOR',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "manifestations" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "protocol" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "author_name" TEXT,
    "author_email" TEXT,
    "status" TEXT NOT NULL DEFAULT 'RECEBIDA',
    "response_text" TEXT,
    "responded_by" INTEGER,
    "responded_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "manifestation_history" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "manifestation_id" INTEGER NOT NULL,
    "status_from" TEXT,
    "status_to" TEXT NOT NULL,
    "note" TEXT,
    "changed_by" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "manifestation_history_manifestation_id_fkey" FOREIGN KEY ("manifestation_id") REFERENCES "manifestations" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "news" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "cover_image" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "author_id" INTEGER NOT NULL,
    "published_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "news_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "manifestations_protocol_key" ON "manifestations"("protocol");

-- CreateIndex
CREATE INDEX "manifestations_protocol_idx" ON "manifestations"("protocol");

-- CreateIndex
CREATE INDEX "manifestations_status_idx" ON "manifestations"("status");

-- CreateIndex
CREATE INDEX "manifestations_created_at_idx" ON "manifestations"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "news_slug_key" ON "news"("slug");
