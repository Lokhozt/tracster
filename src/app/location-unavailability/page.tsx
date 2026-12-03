import { addDays, format, startOfWeek } from "date-fns";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/AppShell";
import { HelpButton } from "@/components/HelpButton";
import { UnavailabilityCalendar } from "@/components/UnavailabilityCalendar";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  getLocationUnavailabilityInRange,
  serializeLocationUnavailability,
} from "@/lib/location-unavailability";
import { canManageSettings } from "@/lib/roles";
import { getSiteSettings } from "@/lib/site-settings";

export default async function LocationUnavailabilityPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!(await canManageSettings(user.id))) {
    redirect("/");
  }

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekEnd = addDays(weekStart, 7);

  const [t, tComponents, locations, settings] = await Promise.all([
    getTranslations("Pages.LocationUnavailability"),
    getTranslations("Components"),
    prisma.location.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    getSiteSettings(),
  ]);

  if (locations.length === 0) {
    return (
      <AppShell title={t("title")}>
        <p className="mb-4 text-stone-600">{t("noLocations")}</p>
        <Link href="/settings" className="text-sm font-medium text-stone-800 underline">
          {t("addLocationsLink")}
        </Link>
      </AppShell>
    );
  }

  const firstLocationId = locations[0]!.id;
  const timeframes = await getLocationUnavailabilityInRange(
    firstLocationId,
    weekStart,
    weekEnd,
  );

  return (
    <AppShell
      title={
        <>
          {t("title")}
          <HelpButton title={t("title")} className="sm:hidden">
            <p>{t("intro")}</p>
            <p>{tComponents("unavailabilityHelp")}</p>
          </HelpButton>
        </>
      }
    >
      <p className="mb-6 max-w-prose hidden text-stone-600 sm:block">{t("intro")}</p>
      <UnavailabilityCalendar
        resource="location"
        currentUserId={firstLocationId}
        entityOptions={locations.map((location) => ({
          id: location.id,
          name: location.name,
        }))}
        initialTimeframes={timeframes.map(serializeLocationUnavailability)}
        initialWeekStart={format(weekStart, "yyyy-MM-dd")}
        startOfDayHour={settings.startOfDayHour}
      />
    </AppShell>
  );
}