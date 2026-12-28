import { describe, expect, it } from "@jest/globals";
import {
  canRoleAccessIntent,
  getSupportedIntentsForRoles,
  matchIntent,
  matchIntentWithParams,
  normalizePrompt,
  resolveDateRange,
} from "../intentMatcher";

describe("intentMatcher", () => {
  it("normalizes lowercase, punctuation, extra whitespace, and polite prefixes", () => {
    expect(normalizePrompt("  Please,   How MANY   system users?!  ")).toBe(
      "how many system users"
    );
    expect(normalizePrompt("Can you show me total profiles?")).toBe(
      "total profiles"
    );
  });

  it("matches approved system user aggregate aliases deterministically", () => {
    expect(matchIntent("How many system users?")?.id).toBe("SYSTEM_USERS_COUNT");
    expect(matchIntent("Count system users")?.id).toBe("SYSTEM_USERS_COUNT");
    expect(matchIntent("Show total system users")?.id).toBe("SYSTEM_USERS_COUNT");
  });

  it("matches all 9 parameterized read-only questions dynamically", () => {
    const refDate = new Date("2026-12-15T00:00:00Z");

    expect(matchIntentWithParams("How many groups are assigned to john.smith?")).toMatchObject({
      intent: { id: "USER_GROUP_COUNT" },
      params: { username: "john.smith" },
    });

    expect(matchIntentWithParams("Which groups are assigned to jane.doe@example.com?")).toMatchObject({
      intent: { id: "USER_GROUP_LIST" },
      params: { username: "jane.doe@example.com" },
    });

    expect(matchIntentWithParams("Which profiles are assigned to alice_w?")).toMatchObject({
      intent: { id: "USER_PROFILE_LIST" },
      params: { username: "alice_w" },
    });

    expect(matchIntentWithParams("What licenses does bob.jones have?")).toMatchObject({
      intent: { id: "USER_LICENSE_LIST" },
      params: { username: "bob.jones" },
    });

    expect(matchIntentWithParams("When does john.smith’s license expire?")).toMatchObject({
      intent: { id: "USER_LICENSE_EXPIRY" },
      params: { username: "john.smith" },
    });

    expect(matchIntentWithParams("Which licenses expire this month?", refDate)).toMatchObject({
      intent: { id: "EXPIRING_LICENSE_LIST" },
      params: { from: "2026-12-01", to: "2026-12-31", dateLabel: "this month" },
    });

    expect(matchIntentWithParams("How many users are in the Engineering group?")).toMatchObject({
      intent: { id: "GROUP_USER_COUNT" },
      params: { groupName: "engineering" },
    });

    expect(matchIntentWithParams("Which users belong to the Platform QA group?")).toMatchObject({
      intent: { id: "GROUP_USER_LIST" },
      params: { groupName: "platform qa" },
    });

    expect(matchIntentWithParams("Is john.smith active or disabled?")).toMatchObject({
      intent: { id: "USER_STATUS" },
      params: { username: "john.smith" },
    });
  });

  it("resolves explicit ISO date ranges and next month", () => {
    const refDate = new Date("2026-12-15T00:00:00Z");
    expect(resolveDateRange("next month", refDate)).toEqual({
      from: "2027-01-01",
      to: "2027-01-31",
      dateLabel: "next month",
    });
    expect(resolveDateRange("2026-01-01 to 2026-01-31", refDate)).toEqual({
      from: "2026-01-01",
      to: "2026-01-31",
      dateLabel: "2026-01-01 to 2026-01-31",
    });
  });

  it("rejects unsupported, SQL-like, and mutating prompts", () => {
    expect(matchIntent("")).toBeNull();
    expect(matchIntent("SELECT * FROM users")).toBeNull();
    expect(matchIntent("Delete all system users")).toBeNull();
    expect(matchIntent("Create a new user group")).toBeNull();
    expect(matchIntent("Update license expiration date")).toBeNull();
    expect(matchIntent("Tell me user email addresses")).toBeNull();
    expect(matchIntent("Which licenses expire sometime soon?")).toBeNull();
  });

  it("filters UX intent visibility correctly by role", () => {
    const adminIds = getSupportedIntentsForRoles(["admin"]).map((i) => i.id);
    expect(adminIds).toContain("USER_GROUP_COUNT");
    expect(adminIds).toContain("USER_STATUS");
    expect(adminIds).toContain("GROUP_USER_LIST");
    expect(adminIds).not.toContain("USER_LICENSE_LIST");
    expect(adminIds).not.toContain("EXPIRING_LICENSE_LIST");

    const superIds = getSupportedIntentsForRoles(["superuser"]).map((i) => i.id);
    expect(superIds).toContain("USER_LICENSE_LIST");
    expect(superIds).toContain("USER_LICENSE_EXPIRY");
    expect(superIds).toContain("EXPIRING_LICENSE_LIST");
    expect(superIds).toContain("GROUP_USER_COUNT");
    expect(superIds).not.toContain("USER_STATUS");

    const systemUsersIntent = matchIntent("How many system users?")!;
    expect(canRoleAccessIntent(systemUsersIntent, ["licenseuser"])).toBe(false);
    expect(canRoleAccessIntent(systemUsersIntent, ["ADMIN"])).toBe(true);
  });
});
