import { z } from "zod";
import { MAX_REPEAT_WEEKS, MIN_REPEAT_WEEKS } from "@/lib/event-recurrence";
import { isWhatsAppUrl } from "@/lib/whatsapp";

export const registerSchema = z.object({
  firstName: z.string().trim().min(1).max(50),
  lastName: z.string().trim().min(1).max(50),
  email: z.string().trim().email(),
  phone: z.string().trim().max(30).optional(),
  dateOfBirth: z.string().date().optional(),
  password: z.string().min(8).max(100),
});

export const createUserSchema = registerSchema.extend({
  role: z.enum(["USER", "MANAGER", "ADMIN"]).optional(),
  isCompetitor: z.boolean().optional(),
});

export const updateUserSchema = z.object({
  firstName: z.string().trim().min(1).max(50),
  lastName: z.string().trim().min(1).max(50),
  email: z.string().trim().email(),
  phone: z.string().trim().max(30).optional(),
  dateOfBirth: z.string().date().nullable().optional(),
});

export const adminPrivilegesSchema = z.object({
  enabled: z.boolean(),
});

export const competitorStatusSchema = z.object({
  isCompetitor: z.boolean(),
});

export const birthdayPlanningVisibilitySchema = z.object({
  showBirthdayOnPlanning: z.boolean(),
});

export const applyToUpcomingBodySchema = z.object({
  applyToUpcoming: z.boolean().optional(),
});

export const updateOwnProfileSchema = z.object({
  firstName: z.string().trim().min(1).max(50),
  lastName: z.string().trim().min(1).max(50),
  phone: z.string().trim().max(30).optional(),
});

export const profilePhotoUploadSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  mimeType: z.string().trim().min(1).max(150),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(5 * 1024 * 1024, { message: "Profile photos are limited to 5 MB." }),
});

export const profilePhotoCompleteSchema = z.object({
  storageKey: z.string().trim().min(1).max(512),
});

const isoDateKeySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const locationUnavailabilityQuerySchema = z.object({
  from: z.string().datetime(),
  to: z.string().datetime(),
  locationIds: z.array(z.string().trim().min(1)).min(1),
});

export const locationUnavailabilityBulkSchema = z.object({
  days: z.array(isoDateKeySchema).min(1),
  locationIds: z.array(z.string().trim().min(1)).min(1),
  unavailabilities: z.array(
    z.object({
      locationId: z.string().trim().min(1),
      startsAt: z.string().datetime(),
      endsAt: z.string().datetime(),
    }),
  ),
});

/** Account preferences saved one at a time from the Compte page. */
export const updateOwnPreferencesSchema = z.object({
  displayLanguage: z.enum(["english", "french"]).optional(),
  disableSeasonalStyle: z.boolean().optional(),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(["USER", "MANAGER", "ADMIN"]),
});

export const transferOwnershipSchema = z.object({
  userId: z.string().min(1),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const passwordResetLinkSchema = z.object({
  hours: z.union([z.literal(1), z.literal(24), z.literal(168)]),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).max(100),
});

export const whatsappUrlSchema = z.preprocess(
  (value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
  },
  z
    .string()
    .max(2048, { message: "WhatsApp links are limited to 2048 characters." })
    .refine(isWhatsAppUrl, { message: "Enter a valid WhatsApp link." })
    .nullable()
    .optional(),
);

export const choreographySchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional(),
  whatsappUrl: whatsappUrlSchema,
  allowParticipantJoin: z.boolean().optional(),
  allowJoinRequests: z.boolean().optional(),
  hideFromNonParticipants: z.boolean().optional(),
}).superRefine((value, context) => {
  if (value.allowParticipantJoin && value.allowJoinRequests) {
    context.addIssue({
      code: "custom",
      message: "Participants cannot both join freely and request to join.",
    });
  }
});

export const choreographyLifecycleSchema = z.object({
  confirmUpcoming: z.boolean().optional(),
});

export const assignUserSchema = z.object({
  userId: z.string().min(1),
});

export const joinRequestDecisionSchema = z.object({
  userId: z.string().min(1),
  action: z.enum(["accept", "decline"]),
});

const locationFieldsSchema = {
  locationId: z.string().min(1).nullable().optional(),
  location: z.string().trim().max(200).nullable().optional(),
};

function refineExclusiveLocation(
  value: { locationId?: string | null; location?: string | null },
  context: z.RefinementCtx,
) {
  if (value.locationId && value.location) {
    context.addIssue({
      code: "custom",
      message: "Choose a listed location or a unique location, not both.",
    });
  }
}

export const locationSchema = z.object({
  name: z.string().trim().min(1).max(200),
});

export const tagSchema = z.object({
  name: z.string().trim().min(1).max(40),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Color must be a hex value such as #3b82f6."),
});

export const choreographyTagsSchema = z.object({
  tagIds: z.array(z.string().min(1)).max(50),
});

export const siteSettingsSchema = z.object({
  allowUserCreateChoreographies: z.boolean(),
  allowUserCreateEvents: z.boolean(),
  startOfDayHour: z.number().int().min(0).max(23),
  showBirthdaysOnPlanning: z.boolean(),
  showChoreographyTags: z.boolean(),
  messageOfTheDay: z.string().max(2000).optional(),
});

export const rehearsalSchema = z.object({
  title: z.string().trim().max(120).optional(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime().optional(),
  ...locationFieldsSchema,
  notes: z.string().trim().max(1000).optional(),
  groupId: z.string().min(1).optional(),
  applyToUpcoming: z.boolean().optional(),
}).superRefine(refineExclusiveLocation);

export const rehearsalConflictSchema = z.object({
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime().optional(),
  groupId: z.string().min(1).optional(),
});

export const groupSchema = z.object({
  name: z.string().trim().min(1).max(80),
  memberIds: z.array(z.string().min(1)).min(1),
});

export const unavailabilitySchema = z.object({
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
});

export const unavailabilityRangeSchema = z.object({
  from: z.string().datetime(),
  to: z.string().datetime(),
});

export const availabilitySchema = z.object({
  status: z.enum(["AVAILABLE", "UNAVAILABLE", "MAYBE"]),
});

export const representationSchema = z.object({
  title: z.string().trim().max(120).optional(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime().optional(),
  ...locationFieldsSchema,
  notes: z.string().trim().max(1000).optional(),
  choreographyIds: z.array(z.string()).optional(),
}).superRefine(refineExclusiveLocation);

export const linkRepresentationSchema = z.object({
  representationId: z.string().min(1),
});

export const choreographyLinkSchema = z.object({
  choreographyId: z.string().min(1),
  groupId: z.string().min(1).nullable().optional(),
});

export const linkChoreographySchema = choreographyLinkSchema;

export const eventTypeSchema = z.object({
  name: z.string().trim().min(1).max(80),
});

export const eventSchema = z.object({
  typeId: z.string().min(1),
  title: z.string().trim().max(120).optional(),
  description: z.string().trim().max(2000).optional(),
  notes: z.string().trim().max(1000).optional(),
  whatsappUrl: whatsappUrlSchema,
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime().optional(),
  ...locationFieldsSchema,
  participantIds: z.array(z.string()).optional(),
  barSlotUserIds: z.array(z.string()).max(3).optional(),
  choreographyId: z.string().min(1).nullable().optional(),
  choreographyIds: z.array(z.string()).optional(),
  choreographyLinks: z.array(choreographyLinkSchema).optional(),
  groupId: z.string().min(1).nullable().optional(),
  allowParticipantJoin: z.boolean().optional(),
  allowJoinRequests: z.boolean().optional(),
  hideFromNonParticipants: z.boolean().optional(),
  partyBarSlotsEnabled: z.boolean().optional(),
  repeatWeekday: z.number().int().min(0).max(6).optional(),
  repeatWeeks: z.number().int().min(MIN_REPEAT_WEEKS).max(MAX_REPEAT_WEEKS).optional(),
  applyToUpcoming: z.boolean().optional(),
}).superRefine((value, context) => {
  if (value.allowParticipantJoin && value.allowJoinRequests) {
    context.addIssue({
      code: "custom",
      message: "Participants cannot both join freely and request to join.",
    });
  }
  if ((value.repeatWeekday != null) !== (value.repeatWeeks != null)) {
    context.addIssue({
      code: "custom",
      message: "Repeat weekday and number of weeks are both required.",
    });
  }
  refineExclusiveLocation(value, context);
});

export const choreographyResourceVisibilitySchema = z.enum([
  "CHOREOGRAPHER",
  "PARTICIPANT",
  "ALL",
]);

const choreographyResourceDescriptionSchema = z.string().trim().max(1000).optional();

const choreographyResourceUrlSchema = z
  .string()
  .trim()
  .url({ message: "Enter a valid resource URL." })
  .max(2048, { message: "Resource URLs are limited to 2048 characters." })
  .refine((value) => new URL(value).protocol === "https:", {
    message: "Resource links must use HTTPS.",
  });

export const choreographyResourceLinkSchema = z.object({
  url: choreographyResourceUrlSchema,
  description: choreographyResourceDescriptionSchema,
  visibility: choreographyResourceVisibilitySchema,
});

/** Partial update of a published resource (pin, description, visibility, link URL). */
export const choreographyResourceUpdateSchema = z
  .object({
    pinned: z.boolean().optional(),
    description: choreographyResourceDescriptionSchema,
    visibility: choreographyResourceVisibilitySchema.optional(),
    url: choreographyResourceUrlSchema.optional(),
  })
  .refine((value) => Object.values(value).some((field) => field !== undefined), {
    message: "Nothing to update.",
  });

export const choreographyResourceUploadSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  mimeType: z.string().trim().min(1).max(150),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(250 * 1024 * 1024, { message: "Files are limited to 250 MB." }),
  description: choreographyResourceDescriptionSchema,
  visibility: choreographyResourceVisibilitySchema,
});

const documentDescriptionSchema = z.string().trim().max(1000).optional();
const documentTitleSchema = z
  .string()
  .trim()
  .min(1, { message: "Document title is required." })
  .max(200, { message: "Document titles are limited to 200 characters." });
const documentCategoryFields = {
  categoryId: z.string().trim().min(1).optional(),
  categoryName: z
    .string()
    .trim()
    .min(1, { message: "Category name is required." })
    .max(100, { message: "Category names are limited to 100 characters." })
    .optional(),
};

export const documentLinkSchema = z.object({
  title: documentTitleSchema,
  url: z
    .string()
    .trim()
    .url({ message: "Enter a valid resource URL." })
    .max(2048, { message: "Resource URLs are limited to 2048 characters." })
    .refine((value) => new URL(value).protocol === "https:", {
      message: "Resource links must use HTTPS.",
    }),
  description: documentDescriptionSchema,
  ...documentCategoryFields,
}).refine((value) => Boolean(value.categoryId) !== Boolean(value.categoryName), {
  message: "Choose a category or create a new one.",
});

export const documentUploadSchema = z.object({
  title: documentTitleSchema,
  fileName: z.string().trim().min(1).max(255),
  mimeType: z.string().trim().min(1).max(150),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(250 * 1024 * 1024, { message: "Files are limited to 250 MB." }),
  description: documentDescriptionSchema,
  ...documentCategoryFields,
}).refine((value) => Boolean(value.categoryId) !== Boolean(value.categoryName), {
  message: "Choose a category or create a new one.",
});

const schedulingWindowSchema = z.object({
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
});

export const schedulingItemSchema = z.object({
  id: z.string().min(1).max(80),
  choreographyId: z.string().min(1),
  groupId: z.string().min(1).nullable().optional(),
  durationMinutes: z.number().int().min(15).max(12 * 60),
  allowedLocationIds: z.array(z.string().min(1)).default([]),
  allowedWindows: z.array(schedulingWindowSchema).default([]),
});

export const schedulingCollectionSchema = z.object({
  name: z.string().trim().min(1).max(100),
  items: z.array(
    z.object({
      choreographyId: z.string().min(1),
      groupId: z.string().min(1).nullable().optional(),
      durationMinutes: z.number().int().min(15).max(12 * 60),
    }),
  ).min(1).max(40),
});

export const schedulingRequestSchema = z.object({
  items: z.array(schedulingItemSchema).min(1).max(40),
  days: z.array(z.string().date()).min(1).max(14),
  locationIds: z.array(z.string().min(1)).min(1).max(20),
  preferredLocationIds: z.array(z.string().min(1)).max(20).default([]),
  locationUnavailabilities: z.array(
    z.object({
      locationId: z.string().min(1),
      day: z.string().date(),
      startsAt: z.string().datetime(),
      endsAt: z.string().datetime(),
    }),
  ).default([]),
  restMinutes: z.number().int().min(0).max(180),
});

export const schedulingApplySchema = z.object({
  placements: z.array(
    z.object({
      choreographyId: z.string().min(1),
      groupId: z.string().min(1).nullable().optional(),
      locationId: z.string().min(1),
      startsAt: z.string().datetime(),
      endsAt: z.string().datetime(),
    }),
  ).min(1).max(40),
});

export const schedulingConflictsSchema = z.object({
  days: z.array(z.string().date()).min(1).max(14),
  excludeRehearsalIds: z.array(z.string().min(1)).max(40).optional(),
  placements: z.array(
    z.object({
      itemId: z.string().min(1).max(80),
      choreographyId: z.string().min(1),
      groupId: z.string().min(1).nullable().optional(),
      startsAt: z.string().datetime(),
      endsAt: z.string().datetime(),
    }),
  ).min(1).max(40),
});

export const schedulingPlanningPeriodSchema = z.object({
  startDate: z.string().date(),
  endDate: z.string().date(),
});

export const schedulingPlanningApplySchema = schedulingPlanningPeriodSchema.extend({
  placements: z.array(
    z.object({
      eventId: z.string().min(1),
      choreographyId: z.string().min(1),
      groupId: z.string().min(1).nullable().optional(),
      locationId: z.string().min(1),
      startsAt: z.string().datetime(),
      endsAt: z.string().datetime(),
    }),
  ).min(1).max(40),
});

export const schedulingAvailabilityHeatmapSchema = schedulingConflictsSchema.extend({
  selectedItemId: z.string().min(1).max(80),
});

export const choreographyRepresentationSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("create"),
    title: z.string().trim().max(120).optional(),
    startsAt: z.string().datetime(),
    endsAt: z.string().datetime().optional(),
    ...locationFieldsSchema,
    notes: z.string().trim().max(1000).optional(),
  }).superRefine(refineExclusiveLocation),
  z.object({
    mode: z.literal("link"),
    representationId: z.string().min(1),
  }),
]);
