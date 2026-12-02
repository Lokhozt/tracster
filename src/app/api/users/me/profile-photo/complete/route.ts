import { NextRequest } from "next/server";
import { jsonError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  isAllowedProfilePhotoMimeType,
  MAX_PROFILE_PHOTO_BYTES,
} from "@/lib/resource-media";
import {
  deleteChoreographyResourceObjects,
  headChoreographyResourceObject,
  isUserProfilePhotoStorageKey,
} from "@/lib/s3";
import { profilePhotoCompleteSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const parsed = profilePhotoCompleteSchema.safeParse(await request.json());
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }
  const { storageKey } = parsed.data;
  if (!isUserProfilePhotoStorageKey(user.id, storageKey)) {
    return jsonError("Invalid profile photo.", 400);
  }

  let object;
  try {
    object = await headChoreographyResourceObject(storageKey);
  } catch {
    return jsonError("The uploaded file could not be found.", 409);
  }

  if (
    object.contentLength <= 0 ||
    object.contentLength > MAX_PROFILE_PHOTO_BYTES ||
    !isAllowedProfilePhotoMimeType(object.contentType)
  ) {
    try {
      await deleteChoreographyResourceObjects([storageKey]);
    } catch {
      return jsonError("The invalid profile photo could not be deleted.", 503);
    }
    return jsonError("The uploaded file did not match a supported profile photo.", 409);
  }

  const existing = await prisma.user.findUnique({
    where: { id: user.id },
    select: { profilePhotoStorageKey: true },
  });
  const previousKey = existing?.profilePhotoStorageKey;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      profilePhotoStorageKey: storageKey,
      profilePhotoMimeType: object.contentType,
    },
  });

  if (previousKey && previousKey !== storageKey) {
    await deleteChoreographyResourceObjects([previousKey]).catch(() => undefined);
  }

  return Response.json({ ok: true });
}