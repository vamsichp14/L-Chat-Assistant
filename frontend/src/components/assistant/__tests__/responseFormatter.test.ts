import { describe, expect, it } from "@jest/globals";
import { matchIntent } from "../intentMatcher";
import {
  formatAssistantError,
  formatAssistantResponse,
  formatGroupUsersResponse,
  formatLicenseListResponse,
  formatNamedListResponse,
  formatUserStatusResponse,
} from "../responseFormatter";

describe("responseFormatter", () => {
  const baseSummary = {
    totalSystemUsers: 12,
    enabledSystemUsers: 10,
    disabledSystemUsers: 2,
    totalUserGroups: 5,
    totalProfiles: 4,
    totalFloatingLicenses: 25,
    totalStandardLicenses: 40,
    generatedAt: "2026-12-28T10:00:00Z",
  };

  it("formats system user counts including enabled and disabled breakdown", () => {
    const intent = matchIntent("How many system users?")!;
    const result = formatAssistantResponse(intent, baseSummary);
    expect(result.isEmpty).toBe(false);
    expect(result.text).toContain("12 system users");
    expect(result.metrics).toEqual([
      { label: "Total System Users", value: 12 },
      { label: "Enabled", value: 10 },
      { label: "Disabled", value: 2 },
    ]);
  });

  it("formats parameterized named lists, status, licenses, and group users", () => {
    const groupCountIntent = matchIntent("How many groups are assigned to john.smith?")!;
    const groupCount = formatNamedListResponse(groupCountIntent, {
      subject: "john.smith",
      count: 2,
      items: ["Engineering", "QA"],
      truncated: false,
      generatedAt: "2026-12-28T10:00:00Z",
    });
    expect(groupCount.text).toContain("2 enabled groups");

    const emptyProfileIntent = matchIntent("Which profiles are assigned to john.smith?")!;
    const emptyProfiles = formatNamedListResponse(emptyProfileIntent, {
      subject: "john.smith",
      count: 0,
      items: [],
      truncated: false,
      generatedAt: "2026-12-28T10:00:00Z",
    });
    expect(emptyProfiles.isEmpty).toBe(true);

    const status = formatUserStatusResponse({
      displayName: "John Smith",
      enabled: false,
      status: "DISABLED",
      role: "SUPER_USER",
      generatedAt: "2026-12-28T10:00:00Z",
    });
    expect(status.text).toContain("currently disabled");

    const expiryIntent = matchIntent("When does john.smith's license expire?")!;
    const expiry = formatLicenseListResponse(expiryIntent, {
      subject: "John Smith",
      count: 1,
      nearestExpirationDate: "2027-01-15T00:00:00Z",
      licenses: [
        {
          type: "STANDARD",
          profileName: "Pro",
          roleName: "Dev",
          enabled: true,
          expirationDate: "2027-01-15T00:00:00Z",
        },
      ],
      truncated: false,
      generatedAt: "2026-12-28T10:00:00Z",
    });
    expect(expiry.text).toContain("2027-01-15");

    const groupUsersIntent = matchIntent("Which users belong to the Engineering group?")!;
    const groupUsers = formatGroupUsersResponse(groupUsersIntent, {
      groupName: "Engineering",
      totalUsers: 1,
      users: [{ displayName: "John Smith", enabled: true }],
      truncated: false,
      generatedAt: "2026-12-28T10:00:00Z",
    });
    expect(groupUsers.metrics).toEqual([{ label: "John Smith", value: "Active" }]);
  });

  it("formats 400, 401, 403, 404, 409, timeout, and 5xx errors clearly", () => {
    expect(
      formatAssistantError({ response: { status: 400, data: { message: "Bad date range." } } })
    ).toBe("Bad date range.");
    expect(formatAssistantError({ response: { status: 401 } })).toContain(
      "session has expired"
    );
    expect(formatAssistantError({ response: { status: 403 } })).toContain(
      "permission"
    );
    expect(
      formatAssistantError({ response: { status: 404, data: { message: "No matching user was found in your scope." } } })
    ).toContain("No matching user");
    expect(
      formatAssistantError({ response: { status: 409, data: { message: "Multiple users match that name." } } })
    ).toContain("Multiple users match");
    expect(formatAssistantError({ code: "ECONNABORTED" })).toContain(
      "timed out"
    );
    expect(formatAssistantError({ response: { status: 500 } })).toContain(
      "server encountered an error"
    );
  });
});
