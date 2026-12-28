// LIMAS Server sends JSON payloads with Jackson @id references to avoid data duplication.
// This utility resolves those references to reconstruct the original object graph. This is not supported by general JSON parsers.
type EntityCache = Map<string, unknown>;

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const deserializeArray = (data: unknown[], cache: EntityCache): unknown[] =>
  data.map((entry) => deserialize(entry, cache));

const deserializeObject = (
  object: Record<string, unknown>,
  cache: EntityCache
) => {
  const identity = object["@id"];
  if (typeof identity === "string") {
    cache.set(identity, object);
  }

  for (const [property, value] of Object.entries(object)) {
    if (property === "@id") {
      continue;
    }
    object[property] = deserialize(value, cache);
  }

  return object;
};

const deserialize = (data: unknown, cache: EntityCache): unknown => {
  if (data == null) {
    return data;
  }

  if (Array.isArray(data)) {
    return deserializeArray(data, cache);
  }

  if (isPlainObject(data)) {
    return deserializeObject(data, cache);
  }

  if (typeof data === "string") {
    const cached = cache.get(data);
    return cached ?? data;
  }

  return data;
};

export const resolveJacksonIdentity = <T>(payload: T): T =>
  deserialize(payload as unknown, new Map()) as T;
