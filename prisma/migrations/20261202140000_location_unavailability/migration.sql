CREATE TABLE "LocationUnavailability" (
    "id" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LocationUnavailability_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "LocationUnavailability_locationId_startsAt_idx" ON "LocationUnavailability"("locationId", "startsAt");

ALTER TABLE "LocationUnavailability" ADD CONSTRAINT "LocationUnavailability_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;