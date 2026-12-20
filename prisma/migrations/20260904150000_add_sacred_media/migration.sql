-- CreateTable
CREATE TABLE "SacredMedia" (
    "id" TEXT NOT NULL,
    "saintId" TEXT,
    "title" TEXT NOT NULL,
    "subject" TEXT,
    "creator" TEXT,
    "dateCreated" TEXT,
    "sourceUrl" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "license" TEXT NOT NULL,
    "licenseUrl" TEXT,
    "attribution" TEXT NOT NULL,
    "mediaType" TEXT NOT NULL,
    "altText" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "isRelic" BOOLEAN NOT NULL DEFAULT false,
    "publicationStatus" "PublicationStatus" NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SacredMedia_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SacredMedia_saintId_idx" ON "SacredMedia"("saintId");

-- CreateIndex
CREATE INDEX "SacredMedia_mediaType_idx" ON "SacredMedia"("mediaType");

-- AddForeignKey
ALTER TABLE "SacredMedia" ADD CONSTRAINT "SacredMedia_saintId_fkey" FOREIGN KEY ("saintId") REFERENCES "Saint"("id") ON DELETE SET NULL ON UPDATE CASCADE;
