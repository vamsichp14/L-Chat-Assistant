import {
  ASSISTANT_INTENTS,
  type AssistantIntent,
  type AssistantIntentId,
} from "./intentCatalog";

export interface AssistantIntentParams {
  username?: string;
  groupName?: string;
  from?: string;
  to?: string;
  dateLabel?: string;
}

export interface MatchedAssistantIntent {
  intent: AssistantIntent;
  params: AssistantIntentParams;
}

const POLITE_PREFIXES = [
  "please ",
  "can you ",
  "could you ",
  "would you ",
  "tell me ",
  "show me ",
  "give me ",
  "get me ",
  "what is ",
  "whats ",
] as const;

const OPTIONAL_CONNECTOR_WORDS = new Set([
  "of",
  "the",
  "total",
  "number",
  "please",
]);

const SINGULAR_PLURAL_MAP: Readonly<Record<string, string>> = {
  users: "user",
  groups: "group",
  profiles: "profile",
  licenses: "license",
};

function getIntentById(id: AssistantIntentId): AssistantIntent {
  return ASSISTANT_INTENTS.find((intent) => intent.id === id)!;
}

/**
 * Normalizes free-text user input by lowercasing, stripping trailing
 * question/exclamation marks, and collapsing repeated whitespace while
 * preserving dots, hyphens, underscores, and @ used in usernames/emails/dates.
 */
export function normalizePrompt(input: string): string {
  if (!input) {
    return "";
  }

  let normalized = input
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[,?!;]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  let stripped = true;
  while (stripped) {
    stripped = false;
    for (const prefix of POLITE_PREFIXES) {
      if (normalized.startsWith(prefix)) {
        normalized = normalized.slice(prefix.length).trim();
        stripped = true;
      }
    }
  }

  return normalized;
}

/**
 * Canonicalizes a normalized phrase for strict allow-listed static intent
 * matching: strips punctuation, removes optional connector words (of, the,
 * total, number, please), and normalizes singular/plural domain nouns
 * (user/users, group/groups, profile/profiles, license/licenses).
 */
export function canonicalizeStaticIntent(input: string): string {
  const tokens = normalizePrompt(input)
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);

  return tokens
    .filter((token) => !OPTIONAL_CONNECTOR_WORDS.has(token))
    .map((token) => SINGULAR_PLURAL_MAP[token] ?? token)
    .join(" ");
}

function cleanCapturedValue(raw: string): string {
  return raw
    .trim()
    .replace(/^["'`]|["'`]$/g, "")
    .replace(/[.]+$/g, "")
    .trim();
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function formatIsoDate(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function resolveDateRange(
  phrase: string,
  referenceDate: Date = new Date()
): { from: string; to: string; dateLabel: string } | null {
  const year = referenceDate.getUTCFullYear();
  const month = referenceDate.getUTCMonth();

  if (phrase === "this month") {
    const start = new Date(Date.UTC(year, month, 1));
    const end = new Date(Date.UTC(year, month + 1, 0));
    return {
      from: formatIsoDate(start),
      to: formatIsoDate(end),
      dateLabel: "this month",
    };
  }

  if (phrase === "next month") {
    const start = new Date(Date.UTC(year, month + 1, 1));
    const end = new Date(Date.UTC(year, month + 2, 0));
    return {
      from: formatIsoDate(start),
      to: formatIsoDate(end),
      dateLabel: "next month",
    };
  }

  if (phrase === "today") {
    const today = formatIsoDate(referenceDate);
    return { from: today, to: today, dateLabel: "today" };
  }

  const explicitRange = phrase.match(
    /(\d{4}-\d{2}-\d{2})\s+(?:to|and|through|until|-)\s+(\d{4}-\d{2}-\d{2})/
  );
  if (explicitRange) {
    return {
      from: explicitRange[1],
      to: explicitRange[2],
      dateLabel: `${explicitRange[1]} to ${explicitRange[2]}`,
    };
  }

  return null;
}

/**
 * Deterministically matches parameterized read-only intents first, then
 * exact static aggregate intents. Returns null for unsupported or mutating text.
 */
export function matchIntentWithParams(
  input: string,
  referenceDate: Date = new Date()
): MatchedAssistantIntent | null {
  const normalized = normalizePrompt(input);
  if (!normalized) {
    return null;
  }

  // 1. How many groups are assigned to <username>
  const userGroupCountMatch = normalized.match(
    /^(?:how many|count|number of|total) groups (?:are )?(?:assigned to|for|does) ([a-z0-9._@-]+)(?: have)?$/
  );
  if (userGroupCountMatch) {
    return {
      intent: getIntentById("USER_GROUP_COUNT"),
      params: { username: cleanCapturedValue(userGroupCountMatch[1]) },
    };
  }

  // 2. Which groups are assigned to <username>
  const userGroupListMatch = normalized.match(
    /^(?:which|what|list|show) groups (?:are )?(?:assigned to|for|does) ([a-z0-9._@-]+)(?: have)?$/
  );
  if (userGroupListMatch) {
    return {
      intent: getIntentById("USER_GROUP_LIST"),
      params: { username: cleanCapturedValue(userGroupListMatch[1]) },
    };
  }

  // 3. Which profiles are assigned to <username>
  const userProfileListMatch = normalized.match(
    /^(?:which|what|list|show) (?:product )?profiles (?:are )?(?:assigned to|for|does) ([a-z0-9._@-]+)(?: have)?$/
  );
  if (userProfileListMatch) {
    return {
      intent: getIntentById("USER_PROFILE_LIST"),
      params: { username: cleanCapturedValue(userProfileListMatch[1]) },
    };
  }

  // 4. Dynamic USER_LICENSE_LIST (arbitrary runtime username — no allow-list)
  const userLicensePatterns = [
    // "what license(s) does <user> have", "which license(s) are assigned to <user>",
    // "list/show license(s) for <user>", "show license(s) assigned to <user>"
    /^(?:what|which|list|show) licenses? (?:does|for|are assigned to|assigned to) ([a-z0-9._@-]+)(?: have)?$/,
    // "does <user> have a license / licenses"
    /^does ([a-z0-9._@-]+) have (?:a |any )?licenses?$/,
    // "<user>'s license(s)", "show <user>'s license(s)", "list <user>'s license(s)"
    /^(?:(?:show|list|get) )?([a-z0-9._@-]+)'s licenses?$/,
  ];
  for (const pattern of userLicensePatterns) {
    const match = normalized.match(pattern);
    if (match) {
      const candidate = cleanCapturedValue(match[1]);
      if (candidate && !candidate.includes("/") && !candidate.includes("..")) {
        return {
          intent: getIntentById("USER_LICENSE_LIST"),
          params: { username: candidate },
        };
      }
    }
  }

  // 5. When does <username>'s license expire
  const userLicenseExpiryMatch = normalized.match(
    /^when (?:does|do) ([a-z0-9._@-]+?)(?:'s|s)? licenses? expire$/
  );
  if (userLicenseExpiryMatch) {
    return {
      intent: getIntentById("USER_LICENSE_EXPIRY"),
      params: { username: cleanCapturedValue(userLicenseExpiryMatch[1]) },
    };
  }

  // 6. Which licenses expire this month / next month / today / from YYYY-MM-DD to YYYY-MM-DD
  const expiringMatch = normalized.match(
    /^(?:which|what|list|show) licenses (?:expire|expiring)(?: between| from| in| on)?\s+(.+)$/
  );
  if (expiringMatch) {
    const dateRange = resolveDateRange(expiringMatch[1].trim(), referenceDate);
    if (dateRange) {
      return {
        intent: getIntentById("EXPIRING_LICENSE_LIST"),
        params: dateRange,
      };
    }
  }

  // 7. How many users are in the <groupName> group
  const groupUserCountMatch = normalized.match(
    /^(?:how many|count|number of|total) users (?:are )?(?:in|belong to|assigned to)(?: the)? ([a-z0-9._\-\s]+?) group$/
  );
  if (groupUserCountMatch) {
    return {
      intent: getIntentById("GROUP_USER_COUNT"),
      params: { groupName: cleanCapturedValue(groupUserCountMatch[1]) },
    };
  }

  // 8. Which users belong to the <groupName> group
  const groupUserListMatch = normalized.match(
    /^(?:which|what|list|show) users (?:are )?(?:in|belong to|assigned to)(?: the)? ([a-z0-9._\-\s]+?) group$/
  );
  if (groupUserListMatch) {
    return {
      intent: getIntentById("GROUP_USER_LIST"),
      params: { groupName: cleanCapturedValue(groupUserListMatch[1]) },
    };
  }

  // 9. Is <username> active or disabled
  const userStatusMatch = normalized.match(
    /^is ([a-z0-9._@-]+) (?:active or disabled|enabled or disabled|disabled or active|active|disabled|enabled)$/
  );
  if (userStatusMatch) {
    return {
      intent: getIntentById("USER_STATUS"),
      params: { username: cleanCapturedValue(userStatusMatch[1]) },
    };
  }

  // 10. Static aggregate summary intents (canonicalized strict allow-list)
  const canonicalInput = canonicalizeStaticIntent(input);
  if (!canonicalInput) {
    return null;
  }

  for (const intent of ASSISTANT_INTENTS) {
    if (intent.parameterized) {
      continue;
    }
    for (const alias of intent.aliases) {
      if (canonicalInput === canonicalizeStaticIntent(alias)) {
        return { intent, params: {} };
      }
    }
  }

  return null;
}

/**
 * Backward-compatible helper returning just the matched AssistantIntent.
 */
export function matchIntent(input: string): AssistantIntent | null {
  return matchIntentWithParams(input)?.intent ?? null;
}

/**
 * Checks whether the current user's normalized roles include at least one
 * role required by the intent. UX-only; backend enforces real authorization.
 */
export function canRoleAccessIntent(
  intent: AssistantIntent,
  roles: readonly string[]
): boolean {
  const normalizedRoles = roles.map((r) => r.trim().toLowerCase());
  return intent.requiredRoles.some((required) =>
    normalizedRoles.includes(required)
  );
}

/**
 * Returns the approved intents visible to the user's current roles.
 */
export function getSupportedIntentsForRoles(
  roles: readonly string[]
): AssistantIntent[] {
  return ASSISTANT_INTENTS.filter((intent) =>
    canRoleAccessIntent(intent, roles)
  );
}
