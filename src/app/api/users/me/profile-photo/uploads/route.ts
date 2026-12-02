import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { jsonError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import {
  isAllowedProfilePhotoMimeType,
  MAX_PROFILE_PHOTO_BYTES,
  safeResourceFileName,
} from "@/lib/resource-media";
import { createChoreographyResourceUploadUrl, userProfilePhotoObjectKey } from "@/lib/s3";
import { profilePhotoUploadSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const parsed = profilePhotoUploadSchema.safeParse(await request.json());
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }
  if (parsed.data.sizeBytes > MAX_PROFILE_PHOTO_BYTES) {
    return jsonError("Profile photos are limited to 5 MB.");
  }
  if (!isAllowedProfilePhotoMimeType(parsed.data.mimeType)) {
    return jsonError("This file type is not supported.");
  }

  const fileName = `${randomUUID()}-${safeResourceFileName(parsed.data.fileName)}`;
  const storageKey = userProfilePhotoObjectKey(user.id, fileName);

  try {
    const uploadUrl = await createChoreographyResourceUploadUrl({
      key: storageKey,
      mimeType: parsed.data.mimeType,
      sizeBytes: parsed.data.sizeBytes,
    });
    return Response.json(
      {
        storageKey,
        uploadUrl,
        headers: { "Content-Type": parsed.data.mimeType },
      },
      { status: 201 },
    );
  } catch {
    return jsonError("File storage is unavailable.", 503);
  }
}