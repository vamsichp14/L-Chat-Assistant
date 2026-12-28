import type { Group } from "@/models/usermodel";

export const flattenGroups = (
  groups: Group[] | undefined,
  seen = new Set<string>()
): Group[] => {
  if (!groups) return [];

  const flattened: Group[] = [];

  for (const group of groups) {
    const key = String(group.id ?? group["@id"] ?? group.name);

    if (seen.has(key)) continue;

    seen.add(key);
    flattened.push(group);
    flattened.push(...flattenGroups(group.children, seen));
  }

  return flattened;
};
