import { addDays } from "date-fns";
import { localDayKey, startOfLocalDay } from "@/lib/scheduling/intervals";
import type { LocationUnavailability } from "@/lib/scheduling/types";

export function splitIntervalByDay(
  locationId: string,
  start: Date,
  end: Date,
): LocationUnavailability[] {
  const entries: LocationUnavailability[] = [];
  let cursor = start.getTime();
  const endMs = end.getTime();

  while (cursor < endMs) {
    const cursorDate = new Date(cursor);
    const day = localDayKey(cursorDate);
    const nextDay = addDays(startOfLocalDay(cursorDate), 1).getTime();
    const sliceEnd = Math.min(endMs, nextDay);
    if (sliceEnd > cursor) {
      entries.push({
        locationId,
        day,
        startsAt: new Date(cursor).toISOString(),
        endsAt: new Date(sliceEnd).toISOString(),
      });
    }
    cursor = nextDay;
  }

  return entries;
}

export function toSchedulingLocationUnavailabilities(
  rows: Array<{ locationId: string; startsAt: Date; endsAt: Date }>,
): LocationUnavailability[] {
  return rows.flatMap((row) => splitIntervalByDay(row.locationId, row.startsAt, row.endsAt));
}