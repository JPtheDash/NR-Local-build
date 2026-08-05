import { beforeEach, describe, expect, it, vi } from "vitest";

const mockClerkClient = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs/server", () => ({
  clerkClient: mockClerkClient,
}));

const mockPutCustomer = vi.hoisted(() => vi.fn());
const mockPutDevice = vi.hoisted(() => vi.fn());
const mockDeleteDevice = vi.hoisted(() => vi.fn());
const mockMergeCustomers = vi.hoisted(() => vi.fn());
const mockIsConfigured = vi.hoisted(() => vi.fn());
vi.mock("@/lib/customerio/track", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isCustomerioTrackConfigured: mockIsConfigured,
  putCustomer: mockPutCustomer,
  putDevice: mockPutDevice,
  deleteDevice: mockDeleteDevice,
  mergeCustomers: mockMergeCustomers,
}));

const mockListFollowsByUser = vi.hoisted(() => vi.fn());
const mockListForProjection = vi.hoisted(() => vi.fn());
const mockDeleteTombstone = vi.hoisted(() => vi.fn());
const mockDeleteTombstonesForUser = vi.hoisted(() => vi.fn());
const mockGetProjectedEmail = vi.hoisted(() => vi.fn());
const mockSetProjectedEmail = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/store", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  dbStore: {
    follows: { listByUser: mockListFollowsByUser },
    deviceTokens: {
      listForProjection: mockListForProjection,
      deleteTombstone: mockDeleteTombstone,
      deleteTombstonesForUser: mockDeleteTombstonesForUser,
    },
    customerioProjectedEmails: {
      get: mockGetProjectedEmail,
      set: mockSetProjectedEmail,
    },
  },
}));

// Imported after the mocks so it resolves through the mocked module instance
// that customerioDestination also uses (matches the repo's test convention).
import { CustomerioTrackError } from "@/lib/customerio/track";

import { customerioDestination } from "./customerio";

function mockClerkEmail(email: string | null) {
  mockClerkClient.mockResolvedValue({
    users: {
      getUser: vi.fn().mockResolvedValue({
        primaryEmailAddress: email == null ? null : { emailAddress: email },
      }),
    },
  });
}

describe("customerioDestination device projection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsConfigured.mockReturnValue(true);
    mockListFollowsByUser.mockResolvedValue([]);
    mockListForProjection.mockResolvedValue([]);
    mockPutCustomer.mockResolvedValue(undefined);
    mockPutDevice.mockResolvedValue(undefined);
    mockDeleteDevice.mockResolvedValue(undefined);
    mockMergeCustomers.mockResolvedValue(undefined);
    mockDeleteTombstone.mockResolvedValue(undefined);
    mockDeleteTombstonesForUser.mockResolvedValue(undefined);
    mockGetProjectedEmail.mockResolvedValue(null);
    mockSetProjectedEmail.mockResolvedValue(undefined);
    mockClerkEmail("reader@example.com");
  });

  it("adds active tokens and removes tombstoned ones", async () => {
    mockListForProjection.mockResolvedValue([
      { token: "keep", platform: "ios", active: true, lastSeenAt: new Date(0) },
      {
        token: "gone",
        platform: "android",
        active: false,
        lastSeenAt: new Date(0),
      },
    ]);

    await customerioDestination.push({ type: "user", id: "user_1" });

    expect(mockPutDevice).toHaveBeenCalledExactlyOnceWith(
      "reader@example.com",
      { token: "keep", platform: "ios", lastUsed: 0 },
    );
    expect(mockDeleteDevice).toHaveBeenCalledExactlyOnceWith(
      "reader@example.com",
      "gone",
    );
    // A removed tombstone is pruned so it won't re-fire next projection.
    expect(mockDeleteTombstone).toHaveBeenCalledExactlyOnceWith(
      "user_1",
      "gone",
    );
  });

  it("records the projected email after a successful projection", async () => {
    await customerioDestination.push({ type: "user", id: "user_1" });

    expect(mockSetProjectedEmail).toHaveBeenCalledExactlyOnceWith(
      "user_1",
      "reader@example.com",
    );
    // No previous email on record — nothing to merge.
    expect(mockMergeCustomers).not.toHaveBeenCalled();
  });

  it("does not merge when the projected email is unchanged", async () => {
    mockGetProjectedEmail.mockResolvedValue("reader@example.com");

    await customerioDestination.push({ type: "user", id: "user_1" });

    expect(mockMergeCustomers).not.toHaveBeenCalled();
    expect(mockSetProjectedEmail).toHaveBeenCalledExactlyOnceWith(
      "user_1",
      "reader@example.com",
    );
  });

  it("merges the old person into the new one when the primary email moved", async () => {
    mockGetProjectedEmail.mockResolvedValue("old@example.com");
    mockListForProjection.mockResolvedValue([
      { token: "keep", platform: "ios", active: true, lastSeenAt: new Date(0) },
    ]);

    await customerioDestination.push({ type: "user", id: "user_1" });

    // The new person is written first (so the merge primary exists), then the
    // old person folds into it.
    expect(mockPutCustomer).toHaveBeenCalledTimes(1);
    expect(mockMergeCustomers).toHaveBeenCalledExactlyOnceWith(
      "reader@example.com",
      "old@example.com",
    );
    // The current device set is still rebuilt on the surviving person.
    expect(mockPutDevice).toHaveBeenCalledExactlyOnceWith(
      "reader@example.com",
      { token: "keep", platform: "ios", lastUsed: 0 },
    );
    expect(mockSetProjectedEmail).toHaveBeenCalledExactlyOnceWith(
      "user_1",
      "reader@example.com",
    );
  });

  it("does not record the new email when the merge is rate limited", async () => {
    mockGetProjectedEmail.mockResolvedValue("old@example.com");
    mockListForProjection.mockResolvedValue([
      { token: "a", platform: "ios", active: true, lastSeenAt: new Date(0) },
    ]);
    mockMergeCustomers.mockRejectedValue(
      new CustomerioTrackError("POST", "/merge_customers", 429),
    );

    await expect(
      customerioDestination.push({ type: "user", id: "user_1" }),
    ).rejects.toBeInstanceOf(CustomerioTrackError);
    expect(mockSetProjectedEmail).not.toHaveBeenCalled();
    // The merge throws before the device projection runs.
    expect(mockPutDevice).not.toHaveBeenCalled();
  });

  it("treats a 404 on merge as already merged and records the new email", async () => {
    mockGetProjectedEmail.mockResolvedValue("old@example.com");
    mockMergeCustomers.mockRejectedValue(
      new CustomerioTrackError("POST", "/merge_customers", 404),
    );

    await customerioDestination.push({ type: "user", id: "user_1" });

    expect(mockSetProjectedEmail).toHaveBeenCalledExactlyOnceWith(
      "user_1",
      "reader@example.com",
    );
  });

  it("prunes a tombstone even when the delete 4xxes, since the device is already gone", async () => {
    mockListForProjection.mockResolvedValue([
      {
        token: "gone",
        platform: "ios",
        active: false,
        lastSeenAt: new Date(0),
      },
    ]);
    mockDeleteDevice.mockRejectedValue(
      new CustomerioTrackError("DELETE", "/x", 404),
    );

    await customerioDestination.push({ type: "user", id: "user_1" });

    expect(mockDeleteTombstone).toHaveBeenCalledExactlyOnceWith(
      "user_1",
      "gone",
    );
  });

  it("does not prune a tombstone when the delete 5xxes, so the drain retries", async () => {
    mockListForProjection.mockResolvedValue([
      {
        token: "gone",
        platform: "ios",
        active: false,
        lastSeenAt: new Date(0),
      },
    ]);
    mockDeleteDevice.mockRejectedValue(
      new CustomerioTrackError("DELETE", "/x", 503),
    );

    await expect(
      customerioDestination.push({ type: "user", id: "user_1" }),
    ).rejects.toBeInstanceOf(CustomerioTrackError);
    expect(mockDeleteTombstone).not.toHaveBeenCalled();
  });

  it("does NOT prune a tombstone on a 429 — the delete must retry, not leak", async () => {
    mockListForProjection.mockResolvedValue([
      {
        token: "gone",
        platform: "ios",
        active: false,
        lastSeenAt: new Date(0),
      },
    ]);
    mockDeleteDevice.mockRejectedValue(
      new CustomerioTrackError("DELETE", "/x", 429),
    );

    await expect(
      customerioDestination.push({ type: "user", id: "user_1" }),
    ).rejects.toBeInstanceOf(CustomerioTrackError);
    expect(mockDeleteTombstone).not.toHaveBeenCalled();
  });

  it("rethrows a 429 on add so the drain retries rather than dropping the device", async () => {
    mockListForProjection.mockResolvedValue([
      { token: "a", platform: "ios", active: true, lastSeenAt: new Date(0) },
    ]);
    mockPutDevice.mockRejectedValue(new CustomerioTrackError("PUT", "/x", 429));

    await expect(
      customerioDestination.push({ type: "user", id: "user_1" }),
    ).rejects.toBeInstanceOf(CustomerioTrackError);
  });

  it("skips the projection and resolves tombstones when the user has no email", async () => {
    mockClerkEmail(null);
    mockListForProjection.mockResolvedValue([
      { token: "a", platform: "ios", active: true, lastSeenAt: new Date(0) },
    ]);

    await customerioDestination.push({ type: "user", id: "user_1" });

    expect(mockPutCustomer).not.toHaveBeenCalled();
    expect(mockPutDevice).not.toHaveBeenCalled();
    expect(mockDeleteDevice).not.toHaveBeenCalled();
    expect(mockMergeCustomers).not.toHaveBeenCalled();
    // With no person to remove them from, tombstone removals are vacuous —
    // resolve them here rather than stranding the rows forever.
    expect(mockDeleteTombstonesForUser).toHaveBeenCalledExactlyOnceWith(
      "user_1",
    );
  });

  it("swallows a permanent 4xx so it does not wedge the person, and keeps going", async () => {
    mockListForProjection.mockResolvedValue([
      { token: "bad", platform: "ios", active: true, lastSeenAt: new Date(0) },
      { token: "ok", platform: "ios", active: true, lastSeenAt: new Date(0) },
    ]);
    mockPutDevice.mockImplementation(
      (_email: string, device: { token: string }) =>
        device.token === "bad"
          ? Promise.reject(new CustomerioTrackError("PUT", "/x", 400))
          : Promise.resolve(undefined),
    );

    await expect(
      customerioDestination.push({ type: "user", id: "user_1" }),
    ).resolves.toBeUndefined();
    // The good token still registered despite the bad one failing.
    expect(mockPutDevice).toHaveBeenCalledTimes(2);
  });

  it("rethrows a transient 5xx so the drain retries the subject", async () => {
    mockListForProjection.mockResolvedValue([
      { token: "a", platform: "ios", active: true, lastSeenAt: new Date(0) },
    ]);
    mockPutDevice.mockRejectedValue(new CustomerioTrackError("PUT", "/x", 503));

    await expect(
      customerioDestination.push({ type: "user", id: "user_1" }),
    ).rejects.toBeInstanceOf(CustomerioTrackError);
  });

  it("does nothing when Customer.io is not configured", async () => {
    mockIsConfigured.mockReturnValue(false);
    mockListForProjection.mockResolvedValue([
      { token: "a", platform: "ios", active: true, lastSeenAt: new Date(0) },
    ]);

    await customerioDestination.push({ type: "user", id: "user_1" });

    expect(mockPutDevice).not.toHaveBeenCalled();
  });
});
