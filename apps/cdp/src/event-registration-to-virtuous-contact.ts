/**
 * apps/cdp/src/event-registration-to-virtuous-contact.ts
 *
 * RudderStack user transformation, attached to the "Virtuous Contacts" webhook destination.
 * Maps EVERY approved 'Event Registration' into a Virtuous Contact-import batch body and the
 * destination POSTs it to POST {baseUrl}/api/Contact/Batch (URL + Authorization on the destination).
 *
 * nri-events now only ever sends CONTACT imports — paid and free registrations alike land here as a
 * contact (associated with the event via eventId/eventName/invited/rsvp/rsvpResponse/attended right
 * on the contact; never marked attended, that's set in Virtuous). No gift is created here: once
 * Virtuous has the contact, the nri-events Virtuous contact webhook adds any gift/pledge directly to
 * the resolved contact. All identifiers are resolved UPSTREAM on properties.virtuous — NO lookups.
 *
 * Returning undefined drops the event. We drop when:
 *   - it isn't an 'Event Registration', or
 *   - properties.virtuous.enabled is false (event not synced / registration not approved).
 *
 * referenceSource (our transaction source) + referenceId (= the registration id) make the import
 * idempotent AND are the ONLY link back to nri-events: the contact webhook reads this reference to
 * resolve the registration ↔ Virtuous contact id mapping (no email matching).
 */
interface VirtuousContact {
  referenceId: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  phone: string | null;
  address: {
    address1: string | null;
    address2: string | null;
    city: string | null;
    state: string | null;
    postal: string | null;
    country: string | null;
  };
}

interface VirtuousEventAttendee {
  eventId: number | null;
  eventName: string | null;
  invited: boolean;
  rsvp: boolean;
  rsvpResponse: boolean;
  attended: boolean;
}

interface VirtuousBlock {
  enabled: boolean;
  transactionSource: string;
  contact: VirtuousContact;
  event: VirtuousEventAttendee;
}

interface RudderEvent {
  event?: string;
  properties?: { virtuous?: VirtuousBlock };
}

export function transformEvent(event: RudderEvent): unknown {
  if (event.event !== "Event Registration") {
    return undefined;
  }
  const v = event.properties?.virtuous;
  if (!v?.enabled) {
    return undefined;
  }

  const c = v.contact;
  const e = v.event;

  return {
    referenceSource: v.transactionSource,
    contacts: [
      {
        referenceId: c.referenceId,
        // A single registrant is modeled as a Household carrying the person's name.
        contactType: "Household",
        name: c.name,
        firstName: c.firstName,
        lastName: c.lastName,
        emailType: "Home Email",
        email: c.email,
        ...(c.phone ? { phoneType: "Home Phone", phone: c.phone } : {}),
        address1: c.address.address1,
        address2: c.address.address2,
        city: c.address.city,
        state: c.address.state,
        postal: c.address.postal,
        country: c.address.country,
        // Event association — same fields as the gift transaction's eventAttendee, flattened.
        eventId: e.eventId,
        eventName: e.eventName,
        invited: e.invited,
        rsvp: e.rsvp,
        rsvpResponse: e.rsvpResponse,
        attended: e.attended,
      },
    ],
  };
}
