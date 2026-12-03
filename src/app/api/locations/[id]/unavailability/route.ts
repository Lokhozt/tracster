import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { forbidden, jsonError, notFound, unauthorized } from "@/lib/api";
import {
  getLocationUnavailabilityInRange,
  saveMergedLocationUnavailability,
  serializeLocationUnavailability,
  validateUnavailabilityRange,
} from "@/lib/location-unavailability";
import { canManageSettings } from "@/lib/roles";
import { unavailabilityRangeSchema, unavailabilitySchema } from "@/lib/validations";

type RouteContext = { params: Promise<{ id: string }> };

async function resolveLocation(actorId: string, locationId: string) {
  if (!(await canManageSettings(actorId))) {
    return { error: await forbidden() };
  }
  const location = await prisma.location.findUnique({
    where: { id: locationId },
    select: { id: true },
  });
  if (!location) {
    return { error: await notFound("Location") };
  }
  return { locationId: location.id };
}

export async function GET(request: NextRequest, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const { id } = await context.params;
  const resolved = await resolveLocation(user.id, id);
  if ("error" in resolved) {
    return resolved.error;
  }

  const parsed = unavailabilityRangeSchema.safeParse({
    from: request.nextUrl.searchParams.get("from"),
    to: request.nextUrl.searchParams.get("to"),
  });
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid range.");
  }

  const from = new Date(parsed.data.from);
  const to = new Date(parsed.data.to);
  if (to <= from) {
    return jsonError("Range end must be after range start.");
  }

  const entries = await getLocationUnavailabilityInRange(resolved.locationId, from, to);
  return Response.json({
    timeframes: entries.map(serializeLocationUnavailability),
  });
}

export async function POST(request: NextRequest, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const { id } = await context.params;
  const resolved = await resolveLocation(user.id, id);
  if ("error" in resolved) {
    return resolved.error;
  }

  const parsed = unavailabilitySchema.safeParse(await request.json());
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  const startsAt = new Date(parsed.data.startsAt);
  const endsAt = new Date(parsed.data.endsAt);
  const rangeError = validateUnavailabilityRange(startsAt, endsAt);
  if (rangeError) {
    return jsonError(rangeError);
  }

  const { entry, deletedIds } = await saveMergedLocationUnavailability(
    resolved.locationId,
    startsAt,
    endsAt,
  );

  return Response.json(
    { timeframe: serializeLocationUnavailability(entry), deletedIds },
    { status: 201 },
  );
}