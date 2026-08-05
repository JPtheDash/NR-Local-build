import type { ApiClient } from "recombee-api-client";
import { errors, requests } from "recombee-api-client";
import { describe, expect, it, vi } from "vitest";

import {
  addUser,
  deleteUser,
  mergeUsers,
  setUserEmail,
  setUserFollowSets,
} from "./users";

const clientWith = (send: ReturnType<typeof vi.fn>) =>
  ({ send }) as unknown as ApiClient;

const responseError = (statusCode: number, message: string) =>
  new errors.ResponseError(new requests.AddUser("user-1"), statusCode, message);

describe("addUser", () => {
  it("sends an AddUser request", async () => {
    const send = vi.fn().mockResolvedValue("ok");

    const result = await addUser({
      client: clientWith(send),
      userId: "user-1",
    });

    expect(result).toEqual({ outcome: "created" });
    expect(send).toHaveBeenCalledTimes(1);
    const request = send.mock.calls[0]?.[0] as requests.AddUser;
    expect(request).toBeInstanceOf(requests.AddUser);
    expect(request.userId).toBe("user-1");
  });

  it("treats a 409 already-present user as success", async () => {
    const send = vi
      .fn()
      .mockRejectedValue(responseError(409, "user user-1 already exists"));

    const result = await addUser({
      client: clientWith(send),
      userId: "user-1",
    });

    expect(result).toEqual({ outcome: "already-exists" });
  });

  it("rethrows non-409 response errors", async () => {
    const send = vi
      .fn()
      .mockRejectedValue(responseError(429, "too many requests"));

    await expect(
      addUser({ client: clientWith(send), userId: "user-1" }),
    ).rejects.toThrow("too many requests");
  });

  it("rethrows non-Recombee errors", async () => {
    const send = vi.fn().mockRejectedValue(new Error("network down"));

    await expect(
      addUser({ client: clientWith(send), userId: "user-1" }),
    ).rejects.toThrow("network down");
  });
});

describe("setUserEmail", () => {
  it("sends a cascadeCreate SetUserValues request with the email property", async () => {
    const send = vi.fn().mockResolvedValue("ok");

    await setUserEmail({
      client: clientWith(send),
      userId: "user-1",
      email: "jane@example.com",
    });

    expect(send).toHaveBeenCalledTimes(1);
    const request = send.mock.calls[0]?.[0] as requests.SetUserValues;
    expect(request).toBeInstanceOf(requests.SetUserValues);
    expect(request.path).toBe("/users/user-1");
    expect(request.values).toEqual({ email: "jane@example.com" });
    expect(request.cascadeCreate).toBe(true);
  });

  it("propagates Recombee errors", async () => {
    const send = vi.fn().mockRejectedValue(new Error("recombee unavailable"));

    await expect(
      setUserEmail({
        client: clientWith(send),
        userId: "user-1",
        email: "jane@example.com",
      }),
    ).rejects.toThrow("recombee unavailable");
  });
});

describe("setUserFollowSets", () => {
  it("sends a cascadeCreate SetUserValues request reassigning the sets wholesale", async () => {
    const send = vi.fn().mockResolvedValue("ok");

    await setUserFollowSets({
      client: clientWith(send),
      userId: "user-1",
      sets: {
        followAuthors: ["person-1", "person-2"],
        followTopics: [],
        followTags: ["tag-1"],
        followSections: [],
        followArticles: ["article-1"],
        followNewsletters: ["newsletter-1"],
      },
    });

    expect(send).toHaveBeenCalledTimes(1);
    const request = send.mock.calls[0]?.[0] as requests.SetUserValues;
    expect(request).toBeInstanceOf(requests.SetUserValues);
    expect(request.path).toBe("/users/user-1");
    expect(request.values).toEqual({
      followAuthors: ["person-1", "person-2"],
      followTopics: [],
      followTags: ["tag-1"],
      followSections: [],
      followArticles: ["article-1"],
      followNewsletters: ["newsletter-1"],
    });
    expect(request.cascadeCreate).toBe(true);
  });

  it("supports partial pushes touching only the named sets", async () => {
    const send = vi.fn().mockResolvedValue("ok");

    await setUserFollowSets({
      client: clientWith(send),
      userId: "anon-1",
      sets: { followNewsletters: ["newsletter-1"] },
    });

    const request = send.mock.calls[0]?.[0] as requests.SetUserValues;
    expect(request.values).toEqual({ followNewsletters: ["newsletter-1"] });
  });

  it("propagates Recombee errors", async () => {
    const send = vi.fn().mockRejectedValue(new Error("recombee unavailable"));

    await expect(
      setUserFollowSets({
        client: clientWith(send),
        userId: "user-1",
        sets: { followAuthors: [] },
      }),
    ).rejects.toThrow("recombee unavailable");
  });
});

describe("deleteUser", () => {
  it("sends a DeleteUser request", async () => {
    const send = vi.fn().mockResolvedValue("ok");

    const result = await deleteUser({
      client: clientWith(send),
      userId: "user-1",
    });

    expect(result).toEqual({ outcome: "deleted" });
    expect(send).toHaveBeenCalledTimes(1);
    const request = send.mock.calls[0]?.[0] as requests.DeleteUser;
    expect(request).toBeInstanceOf(requests.DeleteUser);
    expect(request.userId).toBe("user-1");
  });

  it("reports a missing user instead of throwing", async () => {
    const send = vi
      .fn()
      .mockRejectedValue(responseError(404, "user user-1 does not exist"));

    const result = await deleteUser({
      client: clientWith(send),
      userId: "user-1",
    });

    expect(result).toEqual({ outcome: "not-found" });
  });

  it("rethrows non-404 response errors", async () => {
    const send = vi
      .fn()
      .mockRejectedValue(responseError(429, "too many requests"));

    await expect(
      deleteUser({ client: clientWith(send), userId: "user-1" }),
    ).rejects.toThrow("too many requests");
  });

  it("rethrows non-Recombee errors", async () => {
    const send = vi.fn().mockRejectedValue(new Error("network down"));

    await expect(
      deleteUser({ client: clientWith(send), userId: "user-1" }),
    ).rejects.toThrow("network down");
  });
});

describe("mergeUsers", () => {
  it("sends a cascadeCreate MergeUsers request", async () => {
    const send = vi.fn().mockResolvedValue("ok");

    const result = await mergeUsers({
      client: clientWith(send),
      targetUserId: "jane@example.com",
      sourceUserId: "anon-123",
    });

    expect(result).toEqual({ outcome: "merged" });
    expect(send).toHaveBeenCalledTimes(1);
    const request = send.mock.calls[0]?.[0] as requests.MergeUsers;
    expect(request).toBeInstanceOf(requests.MergeUsers);
    expect(request.targetUserId).toBe("jane@example.com");
    expect(request.sourceUserId).toBe("anon-123");
    expect(request.cascadeCreate).toBe(true);
  });

  it("reports a missing source user instead of throwing", async () => {
    const send = vi
      .fn()
      .mockRejectedValue(responseError(404, "user anon-123 does not exist"));

    const result = await mergeUsers({
      client: clientWith(send),
      targetUserId: "jane@example.com",
      sourceUserId: "anon-123",
    });

    expect(result).toEqual({ outcome: "source-not-found" });
  });

  it("rethrows non-404 response errors", async () => {
    const send = vi
      .fn()
      .mockRejectedValue(responseError(429, "too many requests"));

    await expect(
      mergeUsers({
        client: clientWith(send),
        targetUserId: "jane@example.com",
        sourceUserId: "anon-123",
      }),
    ).rejects.toThrow("too many requests");
  });

  it("rethrows non-Recombee errors", async () => {
    const send = vi.fn().mockRejectedValue(new Error("network down"));

    await expect(
      mergeUsers({
        client: clientWith(send),
        targetUserId: "jane@example.com",
        sourceUserId: "anon-123",
      }),
    ).rejects.toThrow("network down");
  });
});
