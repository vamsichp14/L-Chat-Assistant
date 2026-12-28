import type {
  AssistantGroupUsersResponse,
  AssistantLicenseListResponse,
  AssistantNamedListResponse,
  AssistantSummaryResponse,
  AssistantUserStatusResponse,
} from "@/services/api/assistant";
import type { AssistantIntent } from "./intentCatalog";

export interface AssistantMetricRow {
  label: string;
  value: string | number;
}

export interface FormattedAssistantResult {
  title: string;
  text: string;
  metrics: AssistantMetricRow[];
  generatedAt: string | null;
  isEmpty: boolean;
}

/**
 * Formats an aggregate summary response as plain text + metric rows.
 * Never produces HTML strings.
 */
export function formatAssistantResponse(
  intent: AssistantIntent,
  summary: AssistantSummaryResponse | null | undefined
): FormattedAssistantResult {
  if (!summary) {
    return {
      title: intent.label,
      text: "No summary data was returned by the server.",
      metrics: [],
      generatedAt: null,
      isEmpty: true,
    };
  }

  const generatedAt = summary.generatedAt ?? null;

  switch (intent.id) {
    case "SYSTEM_USERS_COUNT": {
      if (typeof summary.totalSystemUsers !== "number") {
        return unavailableMetric(intent.label, generatedAt);
      }
      const metrics: AssistantMetricRow[] = [
        { label: "Total System Users", value: summary.totalSystemUsers },
      ];
      if (typeof summary.enabledSystemUsers === "number") {
        metrics.push({ label: "Enabled", value: summary.enabledSystemUsers });
      }
      if (typeof summary.disabledSystemUsers === "number") {
        metrics.push({ label: "Disabled", value: summary.disabledSystemUsers });
      }
      return {
        title: "System Users",
        text: `There are ${summary.totalSystemUsers} system user${summary.totalSystemUsers === 1 ? "" : "s"} in total.`,
        metrics,
        generatedAt,
        isEmpty: false,
      };
    }

    case "DISABLED_SYSTEM_USERS_COUNT": {
      if (typeof summary.disabledSystemUsers !== "number") {
        return unavailableMetric(intent.label, generatedAt);
      }
      return {
        title: "Disabled System Users",
        text: `There are ${summary.disabledSystemUsers} disabled system user${summary.disabledSystemUsers === 1 ? "" : "s"}.`,
        metrics: [
          { label: "Disabled System Users", value: summary.disabledSystemUsers },
        ],
        generatedAt,
        isEmpty: false,
      };
    }

    case "USER_GROUPS_COUNT": {
      if (typeof summary.totalUserGroups !== "number") {
        return unavailableMetric(intent.label, generatedAt);
      }
      return {
        title: "User Groups",
        text: `You have access to ${summary.totalUserGroups} enabled user group${summary.totalUserGroups === 1 ? "" : "s"}.`,
        metrics: [{ label: "User Groups", value: summary.totalUserGroups }],
        generatedAt,
        isEmpty: false,
      };
    }

    case "PROFILES_COUNT": {
      if (typeof summary.totalProfiles !== "number") {
        return unavailableMetric(intent.label, generatedAt);
      }
      return {
        title: "Profiles",
        text: `You have access to ${summary.totalProfiles} product profile${summary.totalProfiles === 1 ? "" : "s"}.`,
        metrics: [{ label: "Profiles", value: summary.totalProfiles }],
        generatedAt,
        isEmpty: false,
      };
    }

    case "FLOATING_LICENSES_COUNT": {
      if (typeof summary.totalFloatingLicenses !== "number") {
        return unavailableMetric(intent.label, generatedAt);
      }
      return {
        title: "Floating Licenses",
        text: `There are ${summary.totalFloatingLicenses} floating license${summary.totalFloatingLicenses === 1 ? "" : "s"} visible in your scope.`,
        metrics: [
          { label: "Floating Licenses", value: summary.totalFloatingLicenses },
        ],
        generatedAt,
        isEmpty: false,
      };
    }

    case "STANDARD_LICENSES_COUNT": {
      if (typeof summary.totalStandardLicenses !== "number") {
        return unavailableMetric(intent.label, generatedAt);
      }
      return {
        title: "Standard Licenses",
        text: `There are ${summary.totalStandardLicenses} standard license${summary.totalStandardLicenses === 1 ? "" : "s"} visible in your scope.`,
        metrics: [
          { label: "Standard Licenses", value: summary.totalStandardLicenses },
        ],
        generatedAt,
        isEmpty: false,
      };
    }

    case "SUMMARY_OVERVIEW": {
      const metrics: AssistantMetricRow[] = [];
      if (typeof summary.totalSystemUsers === "number") {
        metrics.push({ label: "System Users", value: summary.totalSystemUsers });
      }
      if (typeof summary.disabledSystemUsers === "number") {
        metrics.push({
          label: "Disabled System Users",
          value: summary.disabledSystemUsers,
        });
      }
      if (typeof summary.totalUserGroups === "number") {
        metrics.push({ label: "User Groups", value: summary.totalUserGroups });
      }
      if (typeof summary.totalProfiles === "number") {
        metrics.push({ label: "Profiles", value: summary.totalProfiles });
      }
      if (typeof summary.totalFloatingLicenses === "number") {
        metrics.push({
          label: "Floating Licenses",
          value: summary.totalFloatingLicenses,
        });
      }
      if (typeof summary.totalStandardLicenses === "number") {
        metrics.push({
          label: "Standard Licenses",
          value: summary.totalStandardLicenses,
        });
      }

      if (metrics.length === 0) {
        return unavailableMetric(intent.label, generatedAt);
      }

      return {
        title: "LIMAS Summary",
        text: "Here are the current aggregate counts available for your role:",
        metrics,
        generatedAt,
        isEmpty: false,
      };
    }

    default:
      return unavailableMetric(intent.label, generatedAt);
  }
}

export function formatNamedListResponse(
  intent: AssistantIntent,
  data: AssistantNamedListResponse
): FormattedAssistantResult {
  const kind = intent.id === "USER_PROFILE_LIST" ? "profile" : "group";
  const plural = data.count === 1 ? kind : `${kind}s`;

  if (intent.id === "USER_GROUP_COUNT") {
    return {
      title: `Groups for ${data.subject}`,
      text: `${data.subject} is assigned to ${data.count} enabled ${plural}.`,
      metrics: [{ label: "Assigned Groups", value: data.count }],
      generatedAt: data.generatedAt ?? null,
      isEmpty: false,
    };
  }

  if (data.items.length === 0) {
    return {
      title: `${intent.label} (${data.subject})`,
      text: `No ${kind}s are currently assigned to ${data.subject}.`,
      metrics: [{ label: "Total", value: 0 }],
      generatedAt: data.generatedAt ?? null,
      isEmpty: true,
    };
  }

  return {
    title: `${intent.label} (${data.subject})`,
    text: `${data.subject} has ${data.count} ${plural}${data.truncated ? " (showing first 25)" : ""}:`,
    metrics: data.items.map((name, index) => ({
      label: `${index + 1}`,
      value: name,
    })),
    generatedAt: data.generatedAt ?? null,
    isEmpty: false,
  };
}

export function formatUserStatusResponse(
  data: AssistantUserStatusResponse
): FormattedAssistantResult {
  const metrics: AssistantMetricRow[] = [
    { label: "Status", value: data.enabled ? "Active" : "Disabled" },
  ];
  if (data.role) {
    metrics.push({ label: "Role", value: data.role });
  }
  return {
    title: `Status for ${data.displayName}`,
    text: `${data.displayName} is currently ${data.enabled ? "active" : "disabled"}.`,
    metrics,
    generatedAt: data.generatedAt ?? null,
    isEmpty: false,
  };
}

export function formatLicenseListResponse(
  intent: AssistantIntent,
  data: AssistantLicenseListResponse
): FormattedAssistantResult {
  if (data.count === 0 || data.licenses.length === 0) {
    return {
      title: `${intent.label} (${data.subject})`,
      text: `No matching licenses were found for ${data.subject}.`,
      metrics: [{ label: "Total", value: 0 }],
      generatedAt: data.generatedAt ?? null,
      isEmpty: true,
    };
  }

  const metrics: AssistantMetricRow[] = data.licenses.map((lic) => {
    const labelParts = [
      lic.type,
      lic.profileName || "Unknown profile",
      lic.roleName || undefined,
    ].filter(Boolean);
    const expiry = lic.expirationDate
      ? lic.expirationDate.slice(0, 10)
      : "No expiry";
    return {
      label: labelParts.join(" · "),
      value: lic.enabled ? expiry : `${expiry} (Disabled)`,
    };
  });

  if (intent.id === "USER_LICENSE_EXPIRY" && data.nearestExpirationDate) {
    return {
      title: `License Expiry (${data.subject})`,
      text: `Earliest expiration for ${data.subject}: ${data.nearestExpirationDate.slice(0, 10)}.`,
      metrics,
      generatedAt: data.generatedAt ?? null,
      isEmpty: false,
    };
  }

  return {
    title: `${intent.label} (${data.subject})`,
    text: `Found ${data.count} license${data.count === 1 ? "" : "s"}${data.truncated ? " (showing first 25)" : ""}:`,
    metrics,
    generatedAt: data.generatedAt ?? null,
    isEmpty: false,
  };
}

export function formatGroupUsersResponse(
  intent: AssistantIntent,
  data: AssistantGroupUsersResponse
): FormattedAssistantResult {
  if (intent.id === "GROUP_USER_COUNT") {
    return {
      title: `${data.groupName} Group`,
      text: `There ${data.totalUsers === 1 ? "is" : "are"} ${data.totalUsers} user${data.totalUsers === 1 ? "" : "s"} in the ${data.groupName} group.`,
      metrics: [{ label: "Total Users", value: data.totalUsers }],
      generatedAt: data.generatedAt ?? null,
      isEmpty: false,
    };
  }

  if (data.users.length === 0) {
    return {
      title: `Users in ${data.groupName}`,
      text: `No users currently belong to the ${data.groupName} group.`,
      metrics: [{ label: "Total Users", value: 0 }],
      generatedAt: data.generatedAt ?? null,
      isEmpty: true,
    };
  }

  return {
    title: `Users in ${data.groupName}`,
    text: `${data.groupName} has ${data.totalUsers} user${data.totalUsers === 1 ? "" : "s"}${data.truncated ? " (showing first 25)" : ""}:`,
    metrics: data.users.map((u) => ({
      label: u.displayName,
      value: u.enabled ? "Active" : "Disabled",
    })),
    generatedAt: data.generatedAt ?? null,
    isEmpty: false,
  };
}

function unavailableMetric(
  title: string,
  generatedAt: string | null
): FormattedAssistantResult {
  return {
    title,
    text: "This metric is not available for your current role or scope.",
    metrics: [],
    generatedAt,
    isEmpty: true,
  };
}

/**
 * Formats API errors into safe, user-friendly plain text without exposing
 * tokens, headers, or stack traces.
 */
export function formatAssistantError(error: unknown): string {
  if (!error || typeof error !== "object") {
    return "Unable to retrieve summary data right now. Please try again.";
  }

  const err = error as {
    code?: string;
    message?: string;
    response?: { status?: number; data?: { code?: string; message?: string } };
  };

  const status = err.response?.status;
  const serverMessage = err.response?.data?.message;

  if (status === 400) {
    return serverMessage || "Please check your question parameters and try again.";
  }

  if (status === 401) {
    return "Your session has expired or is unauthorized. Please sign in again.";
  }

  if (status === 403) {
    return "You do not have permission to view this metric.";
  }

  if (status === 404) {
    return serverMessage || "No matching user or group was found in your scope.";
  }

  if (status === 409) {
    return (
      serverMessage ||
      "Multiple records matched your query. Please provide a more specific name or email."
    );
  }

  if (
    err.code === "ECONNABORTED" ||
    (typeof err.message === "string" &&
      err.message.toLowerCase().includes("timeout"))
  ) {
    return "The request timed out. Please try again in a moment.";
  }

  if (typeof status === "number" && status >= 500) {
    return "The LIMAS server encountered an error while fetching metrics. Please try again later.";
  }

  return "Unable to retrieve summary data right now. Please check your connection and try again.";
}
