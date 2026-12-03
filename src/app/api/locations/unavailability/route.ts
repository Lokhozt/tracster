import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { forbidden, jsonError, unauthorized } from "@/lib/api";
import {
  getLocationsUnavailabilityInRange,
  replaceLocationUnavailabilityForDays,
  toSchedulingLocationUnavailabilities,
} from "@/lib/location-unavailability";
import { isAdmin } from "@/lib/roles";
import { locationUnavailabilityBulkSchema, locationUnavailabilityQuerySchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  if (!(await isAdmin(user.id))) {
    return forbidden();
  }

  const locationIds = request.nextUrl.searchParams.getAll("locationId");
  const parsed = locationUnavailabilityQuerySchema.safeParse({
    from: request.nextUrl.searchParams.get("from"),
    to: request.nextUrl.searchParams.get("to"),
    locationIds,
  });
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid query.");
  }

  const from = new Date(parsed.data.from);
  const to = new Date(parsed.data.to);
  if (to <= from) {
    return jsonError("Range end must be after range start.");
  }

  const rows = await getLocationsUnavailabilityInRange(parsed.data.locationIds, from, to);
  return Response.json({
    unavailabilities: toSchedulingLocationUnavailabilities(rows),
  });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  if (!(await isAdmin(user.id))) {
    return forbidden();
  }

  const parsed = locationUnavailabilityBulkSchema.safeParse(await request.json());
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  const intervals = parsed.data.unavailabilities.map((entry) => ({
    locationId: entry.locationId,
    startsAt: new Date(entry.startsAt),
    endsAt: new Date(entry.endsAt),
  }));

  for (const interval of intervals) {
    if (interval.endsAt <= interval.startsAt) {
      return jsonError("Each unavailability must end after it starts.");
    }
  }

  await replaceLocationUnavailabilityForDays(
    parsed.data.locationIds,
    parsed.data.days,
    intervals,
  );

  return Response.json({ ok: true });
}