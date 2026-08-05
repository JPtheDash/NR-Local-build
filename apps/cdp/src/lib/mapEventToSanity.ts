/**
 * apps/cdp/src/lib/mapEventToSanity.ts
 *
 * VENDORED COPY of nri-events/lib/sanity/mapEventToSanity.ts. RudderStack transformations
 * run in an isolated sandbox and cannot import from the app repo, so the pure mapping is
 * copied here and bundled into the transform. Keep this in sync with the source of truth
 * in nri-events; a future improvement is to publish it as a shared package consumed by both.
 */

/** Deterministic Sanity document id for an events-app event. */
export function sanityEventId(externalId: string): string {
  return `event.${externalId}`;
}

function toJsonString(value: unknown): string | undefined {
  if (value === null || value === undefined) {
    return undefined;
  }
  if (typeof value === "string") {
    return value;
  }
  try {
    return JSON.stringify(value);
  } catch {
    return undefined;
  }
}

function toIso(value: unknown): string | undefined {
  if (value === null || value === undefined) {
    return undefined;
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value !== "string" && typeof value !== "number") {
    return undefined;
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

type Row = Record<string, unknown>;

export interface EventAggregate {
  event: Row;
  options: Row[];
  fields: Row[];
  landing: Row[];
  attachments: Row[];
}

// eslint-disable-next-line complexity -- flat field-by-field mapping vendored from nri-events; splitting it would diverge from the source of truth
export function mapEventToSanity(aggregate: EventAggregate): {
  _id: string;
  _type: string;
  [key: string]: unknown;
} {
  const { event, options, fields, landing, attachments } = aggregate;

  const externalId = String(event.id);

  return {
    _id: sanityEventId(externalId),
    _type: "events",

    externalId,
    externalSlug: event.slug || externalId,

    name: event.name,
    subtitle: event.subtitle ?? undefined,
    description: event.descriptionMd ?? undefined,
    location: event.location ?? undefined,
    venue: event.venue ?? undefined,
    startAt: toIso(event.startAt),
    endAt: toIso(event.endAt),
    isPublished: event.isPublished ?? false,
    isPublic: event.isPublic ?? false,
    registrationOpenAt: toIso(event.registrationOpenAt),
    registrationCloseAt: toIso(event.registrationCloseAt),
    allowedPaymentMethods: toJsonString(event.allowedPaymentMethods),
    eventEndedMessage: event.eventEndedMessage ?? undefined,
    requiresApproval: event.requiresApproval ?? false,
    approvalEmailTemplate: event.approvalEmailTemplate ?? undefined,
    campaignId: event.campaignId ?? undefined,
    virtuousEventId: event.virtuousEventId ?? undefined,
    timeZone: event.timezone ?? undefined,
    registrationFields: toJsonString(event.registrationFields),
    theme: event.theme ?? undefined,
    themeConfig: toJsonString(event.themeConfig),
    confirmationEmailSubject: event.confirmationEmailSubject ?? undefined,
    confirmationEmailBody: event.confirmationEmailBody ?? undefined,
    notificationEmail: event.notificationEmail ?? undefined,
    hideModifyRegistrationLinks: event.hideModifyRegistrationLinks ?? false,

    registrationOptions: (options ?? []).map((o) => ({
      _type: "eventRegistrationOption",
      _key: o.id,
      externalId: o.id,
      optionType: o.optionType,
      name: o.name ?? undefined,
      description: o.description ?? undefined,
      amountCents: o.amountCents ?? undefined,
      currency: o.currency ?? undefined,
      maxQuantity: o.maxQuantity ?? undefined,
      sortOrder: o.sortOrder ?? undefined,
      isActive: o.isActive ?? undefined,
      stripePriceId: o.stripePriceId ?? undefined,
      isClosed: o.isClosed ?? undefined,
      capacity: o.capacity ?? undefined,
      maxGuests: o.maxGuests ?? undefined,
    })),

    customRegistrationFields: (fields ?? []).map((f) => ({
      _type: "eventRegistrationField",
      _key: f.id,
      externalId: f.id,
      fieldKey: f.fieldKey,
      label: f.label ?? undefined,
      type: f.type,
      isRequired: f.isRequired ?? undefined,
      sortOrder: f.sortOrder ?? undefined,
      optionsJson: toJsonString(f.optionsJson),
      helpText: f.helpText ?? undefined,
    })),

    landingPageContent: (landing ?? []).map((b) => ({
      _type: "eventLandingPageContent",
      _key: b.id,
      externalId: b.id,
      content: b.content ?? undefined,
      type: b.type,
      order: b.order ?? undefined,
      styling: toJsonString(b.styling),
      row: b.row ?? undefined,
      column: b.column ?? undefined,
    })),

    confirmationEmailAttachments: (attachments ?? []).map((a) => ({
      _type: "eventConfirmationEmailAttachments",
      _key: a.id,
      externalId: a.id,
      fileName: a.fileName ?? undefined,
      storageKey: a.storageKey ?? undefined,
      mimeType: a.mimeType ?? undefined,
      sizeBytes: a.sizeBytes ?? undefined,
      emailType: a.emailType ?? undefined,
    })),
  };
}
