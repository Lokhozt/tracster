import { addDays } from "date-fns";
import { prisma } from "@/lib/db";
import { toSchedulingLocationUnavailabilities } from "@/lib/scheduling/location-unavailability-intervals";
import { parseDayKey, startOfLocalDay } from "@/lib/scheduling/intervals";
import {
  serializeUnavailability,
  type SerializedUnavailability,
  validateUnavailabilityRange,
} from "@/lib/unavailability";

export { serializeUnavailability, validateUnavailabilityRange };
export type { SerializedUnavailability };

export type SerializedLocationUnavailability = SerializedUnavailability & {
  locationId: string;
};

export function serializeLocationUnavailability(entry: {
  id: string;
  locationId: string;
  startsAt: Date;
  endsAt: Date;
}): SerializedLocationUnavailability {
  return {
    ...serializeUnavailability(entry),
    locationId: entry.locationId,
  };
}

export async function getLocationUnavailabilityInRange(
  locationId: string,
  from: Date,
  to: Date,
) {
  return prisma.locationUnavailability.findMany({
    where: {
      locationId,
      startsAt: { lt: to },
      endsAt: { gt: from },
    },
    orderBy: { startsAt: "asc" },
  });
}

export async function getLocationsUnavailabilityInRange(
  locationIds: string[],
  from: Date,
  to: Date,
) {
  if (locationIds.length === 0) {
    return [];
  }
  return prisma.locationUnavailability.findMany({
    where: {
      locationId: { in: locationIds },
      startsAt: { lt: to },
      endsAt: { gt: from },
    },
    orderBy: [{ locationId: "asc" }, { startsAt: "asc" }],
  });
}

export async function saveMergedLocationUnavailability(
  locationId: string,
  startsAt: Date,
  endsAt: Date,
  existingId?: string,
) {
  return prisma.$transaction(async (tx) => {
    let mergedStart = startsAt;
    let mergedEnd = endsAt;
    const absorbedIds = new Set<string>();

    while (true) {
      const excludedIds = existingId ? [existingId, ...absorbedIds] : [...absorbedIds];
      const overlapping = await tx.locationUnavailability.findMany({
        where: {
          locationId,
          ...(excludedIds.length > 0 ? { id: { notIn: excludedIds } } : {}),
          startsAt: { lt: mergedEnd },
          endsAt: { gt: mergedStart },
        },
      });

      if (overlapping.length === 0) {
        break;
      }

      for (const entry of overlapping) {
        absorbedIds.add(entry.id);
        if (entry.startsAt < mergedStart) {
          mergedStart = entry.startsAt;
        }
        if (entry.endsAt > mergedEnd) {
          mergedEnd = entry.endsAt;
        }
      }
    }

    const deletedIds = [...absorbedIds];
    if (deletedIds.length > 0) {
      await tx.locationUnavailability.deleteMany({
        where: { locationId, id: { in: deletedIds } },
      });
    }

    if (existingId) {
      const entry = await tx.locationUnavailability.update({
        where: { id: existingId },
        data: {
          startsAt: mergedStart,
          endsAt: mergedEnd,
        },
      });
      return { entry, deletedIds };
    }

    const entry = await tx.locationUnavailability.create({
      data: {
        locationId,
        startsAt: mergedStart,
        endsAt: mergedEnd,
      },
    });
    return { entry, deletedIds };
  });
}

export { toSchedulingLocationUnavailabilities } from "@/lib/scheduling/location-unavailability-intervals";

export async function replaceLocationUnavailabilityForDays(
  locationIds: string[],
  days: string[],
  intervals: Array<{ locationId: string; startsAt: Date; endsAt: Date }>,
) {
  if (locationIds.length === 0 || days.length === 0) {
    return;
  }

  const dayRanges = days.map((day) => {
    const start = parseDayKey(day);
    const end = addDays(startOfLocalDay(start), 1);
    return { start, end };
  });

  await prisma.$transaction(async (tx) => {
    for (const locationId of locationIds) {
      for (const { start, end } of dayRanges) {
        await tx.locationUnavailability.deleteMany({
          where: {
            locationId,
            startsAt: { lt: end },
            endsAt: { gt: start },
          },
        });
      }
    }

    for (const interval of intervals) {
      if (!locationIds.includes(interval.locationId)) {
        continue;
      }
      await tx.locationUnavailability.create({
        data: {
          locationId: interval.locationId,
          startsAt: interval.startsAt,
          endsAt: interval.endsAt,
        },
      });
    }
  });
}