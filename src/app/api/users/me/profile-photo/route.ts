import { NextRequest } from "next/server";
import { jsonError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { deleteChoreographyResourceObjects, openStoredObject } from "@/lib/s3";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { profilePhotoStorageKey: true, profilePhotoMimeType: true },
  });
  if (!record?.profilePhotoStorageKey || !record.profilePhotoMimeType) {
    return new Response(null, { status: 404 });
  }

  if (request.nextUrl.searchParams.get("raw") !== "1") {
    return jsonError('Use ?raw=1 to load the profile photo.', 400);
  }

  try {
    return new Response(await openStoredObject(record.profilePhotoStorageKey), {
      headers: {
        "Content-Type": record.profilePhotoMimeType,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return jsonError("File storage is unavailable.", 503);
  }
}

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { profilePhotoStorageKey: true },
  });
  if (!record?.profilePhotoStorageKey) {
    return Response.json({ ok: true });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      profilePhotoStorageKey: null,
      profilePhotoMimeType: null,
    },
  });

  await deleteChoreographyResourceObjects([record.profilePhotoStorageKey]).catch(() => undefined);

  return Response.json({ ok: true });
}