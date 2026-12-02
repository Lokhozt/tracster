ALTER TABLE "User" ADD COLUMN "profilePhotoStorageKey" TEXT,
ADD COLUMN "profilePhotoMimeType" TEXT;

CREATE UNIQUE INDEX "User_profilePhotoStorageKey_key" ON "User"("profilePhotoStorageKey");