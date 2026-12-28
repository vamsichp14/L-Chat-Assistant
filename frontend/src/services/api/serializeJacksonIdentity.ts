import { v4 as uuidv4 } from "uuid";

type EntityCache = Map<string, Record<string, unknown>>;
type ObjectIdentityCache = WeakMap<Record<string, unknown>, string>;

/* -----------------------------------------------------------------
   Helpers
   ----------------------------------------------------------------- */
const isPlainObject = (val: unknown): val is Record<string, unknown> =>
  Boolean(val) && typeof val === "object" && !Array.isArray(val);

/* -----------------------------------------------------------------
   Public entry point
   ----------------------------------------------------------------- */
export function serializeJacksonIdentity<T>(payload: T): unknown {
  // One fresh cache per call – identical to the legacy `entities = new Map();`
  const entities: EntityCache = new Map();
  const objectIds: ObjectIdentityCache = new WeakMap();
  return serialize(payload as unknown, entities, objectIds);
}

/* -----------------------------------------------------------------
   Core recursive dispatcher
   ----------------------------------------------------------------- */
function serialize(
  data: unknown,
  entities: EntityCache,
  objectIds: ObjectIdentityCache
): unknown {
  // null / undefined – unchanged
  if (data == null) return data;

  // Primitive values – unchanged
  if (typeof data !== "object") return data;

  // Arrays – delegate
  if (Array.isArray(data)) return serializeArray(data, entities, objectIds);

  // Plain objects – delegate
  if (isPlainObject(data)) return serializeObject(data, entities, objectIds);

  // Anything else (Date, Set, Map, …) – let JSON.stringify handle it
  return data;
}

/* -----------------------------------------------------------------
   Array handling – mirrors `serializeArray` from the legacy code
   ----------------------------------------------------------------- */
function serializeArray(
  arr: unknown[],
  entities: EntityCache,
  objectIds: ObjectIdentityCache
): unknown[] {
  const result: unknown[] = [];
  arr.forEach((entity) => result.push(serialize(entity, entities, objectIds)));
  return result;
}

/* -----------------------------------------------------------------
   Object handling – mirrors `serializeObject` from the legacy code
   ----------------------------------------------------------------- */
function serializeObject(
  obj: Record<string, unknown>,
  entities: EntityCache,
  objectIds: ObjectIdentityCache
): unknown {
  // -----------------------------------------------------------------
  // 1️⃣ Ensure the object has an @id (generate a UUID if missing)
  // -----------------------------------------------------------------
  const currentId = ensureIdentity(obj, objectIds);

  // -----------------------------------------------------------------
  // 2️⃣ If this @id is already cached → return the id string (reference)
  // -----------------------------------------------------------------
  if (entities.has(currentId)) {
    return currentId; // reference case – same as legacy `return object['@id'];`
  }

  // -----------------------------------------------------------------
  // 3️⃣ Shallow-clone the object (do NOT mutate the original)
  // -----------------------------------------------------------------
  const clone: Record<string, unknown> = { ...obj, "@id": currentId };

  // Store the clone in the cache *before* recursing – this breaks cycles
  entities.set(currentId, clone);

  // -----------------------------------------------------------------
  // 4️⃣ Walk own properties (skip @id) and apply the legacy rules
  // -----------------------------------------------------------------
  for (const [prop, value] of Object.entries(obj)) {
    if (prop === "@id") continue; // already handled

    // Strip fields that start with '$' (set to undefined)
    if (prop.startsWith("$")) {
      clone[prop] = undefined;
      continue;
    }

    // Recursively serialize the property's value
    clone[prop] = serialize(value, entities, objectIds);
  }

  return clone;
}

function ensureIdentity(
  obj: Record<string, unknown>,
  objectIds: ObjectIdentityCache
): string {
  const existingId = objectIds.get(obj);
  if (existingId) {
    return existingId;
  }

  const providedId = obj["@id"];
  const resolvedId =
    typeof providedId === "string" && providedId.length > 0
      ? providedId
      : uuidv4();

  objectIds.set(obj, resolvedId);
  return resolvedId;
}
