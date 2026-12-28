import { describe, expect, it } from "@jest/globals";
import {
  buildAssistantDeepLink,
  parseAssistantFocusParams,
} from "../deepLinks";

describe("deepLinks", () => {
  it("builds valid numeric deep links containing no PII, emails, UUIDs, or tokens", () => {
    expect(buildAssistantDeepLink("USER_PROFILE_LIST", 742, ["admin"])).toEqual({
      url: "/system-users?userId=742&assistantFocus=true",
      label: "Open System Users",
    });

    expect(buildAssistantDeepLink("USER_GROUP_LIST", 742, ["admin"])).toEqual({
      url: "/system-users?userId=742&assistantFocus=true",
      label: "Open System Users",
    });

    expect(
      buildAssistantDeepLink("USER_LICENSE_LIST", 105, ["superuser"])
    ).toEqual({
      url: "/users-licenses?userId=105&assistantFocus=true",
      label: "Open User Licenses",
    });

    expect(
      buildAssistantDeepLink("GROUP_USER_COUNT", 12, ["superuser"])
    ).toEqual({
      url: "/groups?groupId=12&assistantFocus=true",
      label: "Open User Groups",
    });

    const link = buildAssistantDeepLink("USER_PROFILE_LIST", 742, ["admin"])!;
    expect(link.url).not.toMatch(/@|uuid|token|password|email/i);
  });

  it("returns null for missing, ambiguous, zero, negative, or non-integer resourceId", () => {
    expect(buildAssistantDeepLink("USER_PROFILE_LIST", null, ["admin"])).toBeNull();
    expect(buildAssistantDeepLink("USER_PROFILE_LIST", undefined, ["admin"])).toBeNull();
    expect(buildAssistantDeepLink("USER_PROFILE_LIST", 0, ["admin"])).toBeNull();
    expect(buildAssistantDeepLink("USER_PROFILE_LIST", -5, ["admin"])).toBeNull();
    expect(buildAssistantDeepLink("USER_PROFILE_LIST", 12.34, ["admin"])).toBeNull();
    expect(buildAssistantDeepLink("USER_PROFILE_LIST", Number.NaN, ["admin"])).toBeNull();
  });

  it("never creates or reveals a link when caller lacks role authorization", () => {
    expect(buildAssistantDeepLink("USER_PROFILE_LIST", 742, ["superuser"])).toBeNull();
    expect(buildAssistantDeepLink("USER_LICENSE_LIST", 105, ["admin"])).toBeNull();
    expect(buildAssistantDeepLink("GROUP_USER_COUNT", 12, ["licenseuser"])).toBeNull();
    expect(buildAssistantDeepLink("USER_GROUP_LIST", 742, [])).toBeNull();
  });

  it("handles normal navigation without assistantFocus as completely inactive", () => {
    expect(
      parseAssistantFocusParams(new URLSearchParams(""), "userId")
    ).toEqual({ active: false, targetId: null });

    expect(
      parseAssistantFocusParams(new URLSearchParams("userId=742"), "userId")
    ).toEqual({ active: false, targetId: null });

    expect(
      parseAssistantFocusParams(
        new URLSearchParams("userId=742&assistantFocus=false"),
        "userId"
      )
    ).toEqual({ active: false, targetId: null });
  });

  it("parses valid and stale/invalid assistantFocus query params safely", () => {
    expect(
      parseAssistantFocusParams(
        new URLSearchParams("userId=742&assistantFocus=true"),
        "userId"
      )
    ).toEqual({ active: true, targetId: 742 });

    expect(
      parseAssistantFocusParams(
        new URLSearchParams("userId=not-a-number&assistantFocus=true"),
        "userId"
      )
    ).toEqual({ active: true, targetId: null });

    expect(
      parseAssistantFocusParams(
        new URLSearchParams("userId=0&assistantFocus=true"),
        "userId"
      )
    ).toEqual({ active: true, targetId: null });

    expect(
      parseAssistantFocusParams(
        new URLSearchParams("groupId=550e8400-e29b-41d4-a716-446655440000&assistantFocus=true"),
        "groupId"
      )
    ).toEqual({ active: true, targetId: null });
  });
});
