# LegacyLicenseJson Compilation Error — Investigation Report

**Date:** 2026-12-24  
**Branch:** `feature/PDMAINT-2750_build-error`  
**Investigator:** Beacon (read-only analysis)

---

## 1. Root Cause

**The commit chain that introduced the error is a two-step defect:**

### Step 1: Commit `6f602866` (PDMAINT-2507) — The Introducer
- **Author:** Rutuja Kayat, 2026-12-10
- **What it did:** Added `import com.kpit.limas.service.helper.LegacyLicenseJson;` (line 47) and called `LegacyLicenseJson.writer()` (line 1518) in `LicenseServiceImpl.java`.
- **What it did NOT do:** Create the `LegacyLicenseJson.java` source file.
- This was merged into `development` via PR #832 at `84b9ea28`.
- **The import was added but the class file was never committed.**

### Step 2: Commit `1322be62` (PDMAINT-2757) — The Fix (on a separate branch)
- **Author:** Penchala Vamsi Chebrolu, 2026-12-17
- **What it did:** Created `LegacyLicenseJson.java` in `limas-service/src/main/java/com/kpit/limas/service/helper/`.
- **Branch:** `feature/PDMAINT-2757-limas-date-issues` **ONLY** — this commit is NOT on `development` and NOT on the current branch.

### Gap: Feature Branch `PDMAINT-2750_build-error` inherited the broken state
- The current branch branched from `development` at `84b9ea28` (merge of PDMAINT-2507), which contains the `import` but NOT the class file.
- `LegacyLicenseJson.java` only exists on `feature/PDMAINT-2757-limas-date-issues` (commit `1322be62`).
- Neither `development` nor the current branch `PDMAINT-2750_build-error` has this file.

---

## 2. Evidence Summary

### 2.1 File existence matrix

| Branch / Commit | `LegacyLicenseJson.java` | Import at line 47 | Call at line 1518 |
|---|---|---|---|
| `remotes/origin/development` | **MISSING** | Present | Present |
| `84b9ea28` (merge base 2507→dev) | **MISSING** | Present | Present |
| `6f602866` (PDMAINT-2507 source) | **MISSING** | Present | Present |
| `feature/PDMAINT-2750_build-error` (HEAD) | **MISSING** | Present | Present |
| `feature/PDMAINT-2757-limas-date-issues` | **PRESENT** (1322be62) | Present | Present |

### 2.2 Git graph (simplified)
```
* 5027c2df [PDMAINT-2750] Updated Jenkinsfile        ← HEAD (current branch)
| * a72796ba [PDMAINT-2757] Fix feature delete...    ← PDMAINT-2757 only
| * fed7ada6 [PDMAINT-2757] added new fixes          ← PDMAINT-2757 only
| * 1322be62 [PDMAINT-2757] Added LegacyLicenseJson   ← PDMAINT-2757 only (the fix!)
|/
* 84b9ea28 PR #832: [PDMAINT-2507] merge to dev      ← merge base (BROKEN here)
|\
| * 6f602866 [PDMAINT-2507] Added import + encryptCbc ← source of defect
```

The class file and the import were **never committed together** on the same branch.

### 2.3 All LegacyLicenseJson references in LicenseServiceImpl.java

| Line | Content |
|---|---|
| 47 | `import com.kpit.limas.service.helper.LegacyLicenseJson;` |
| 1518 | `final ObjectWriter ow = LegacyLicenseJson.writer();` |

These are the **only two references** to `LegacyLicenseJson` in the entire repository.

---

## 3. Impact Analysis — What Broke

### 3.1 The `getAesEncryptedLicense()` method (lines 1504–1529)

**Before commit `6f602866` (working):**
```java
var mapper = new ObjectMapper();
mapper.registerModule(new JavaTimeModule());
ObjectWriter ow = mapper.writer();
licenseString = ow.writeValueAsString(licenseMap);
encData = aesEcnProvider.encrypt(licenseString);       // AES/GCM/NoPadding
```

**After commit `6f602866` (broken):**
```java
final ObjectWriter ow = LegacyLicenseJson.writer();     // COMPILE ERROR: class not found
licenseString = ow.writeValueAsString(licenseMap);
encData = aesEcnProvider.encryptCbc(licenseString);      // AES/CBC/PKCS5Padding
```

### 3.2 Two interacting changes in PDMAINT-2507

Commit `6f602866` made **two changes** together:
1. **Serialization:** Replaced `new ObjectMapper()` + `JavaTimeModule` → `LegacyLicenseJson.writer()`
2. **Encryption:** Replaced `encrypt()` (AES/GCM) → `encryptCbc()` (AES/CBC/PKCS5Padding)

These changes are **tightly coupled** — the serialization format change and encryption algorithm change happened in the same commit for the same use case (license payload encryption).

### 3.3 The LegacyLicenseJson class (as it exists on PDMAINT-2757)

```java
package com.kpit.limas.service.helper;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.ObjectWriter;
import com.fasterxml.jackson.databind.SerializationFeature;

public final class LegacyLicenseJson {
    private static final ObjectWriter WRITER;
    static {
        ObjectMapper mapper = new ObjectMapper();
        mapper.configure(SerializationFeature.FAIL_ON_EMPTY_BEANS, false);
        WRITER = mapper.writer();
    }
    private LegacyLicenseJson() { }
    public static ObjectWriter writer() { return WRITER; }
}
```

Key differences from the original `ObjectMapper` usage:
- **No `JavaTimeModule`** — the legacy writer does NOT register `com.fasterxml.jackson.datatype.jsr310.JavaTimeModule`.
- **`FAIL_ON_EMPTY_BEANS = false`** — silently skips empty beans instead of throwing.
- **Singleton pattern** — thread-safe, single writer instance vs `new ObjectMapper()` per call.

### 3.4 The `JavaTimeModule` concern

The original pre-PDMAINT-2507 code registered `JavaTimeModule`, which handles ISO-8601 serialization of `java.time` types (`LocalDate`, `LocalDateTime`, `ZonedDateTime`, `Instant`, etc.):

```java
// Original (working before PDMAINT-2507):
var mapper = new ObjectMapper();
mapper.registerModule(new JavaTimeModule());   // handles java.time serialization
ObjectWriter ow = mapper.writer();
```

The `LegacyLicenseJson` class **does NOT register `JavaTimeModule`**. Without it:
- `LocalDate` serializes as `[2026,1,15]` (array form) instead of `"2026-01-15"` (ISO string)
- `LocalDateTime` serializes as `[2026,1,15,10,30,0]` instead of `"2026-01-15T10:30:00"`
- This is likely the **"legacy"** format the class name refers to — older LIMAS clients may expect the array format, not ISO strings.

### 3.5 The `encrypt()` → `encryptCbc()` change

| Aspect | `encrypt()` (old) | `encryptCbc()` (new) |
|---|---|---|
| Algorithm | AES/GCM/NoPadding | AES/CBC/PKCS5PADDING |
| IV parameter | `GCMParameterSpec(128, iv)` | `IvParameterSpec(iv)` |
| Authenticated | Yes (GCM) | No (CBC) |
| Key | Same (128-bit) | Same (128-bit) |
| IV | Same ("RandomInitVector") | Same ("RandomInitVector") |
| Compatible with legacy | No | Yes (legacy LIMAS server) |

The comment on `encryptCbc()` explicitly states: *"Kept only for the license payload so that it stays compatible with the legacy LIMAS server and its clients."*

---

## 4. Why Eclipse Reports the Error But the Server Starts

This is a **partial-compilation / incremental-build artifact**:

1. Eclipse's JDT compiler compiles on save. When `LicenseServiceImpl.java` references a missing class, Eclipse flags it as an error.
2. However, the `AesEcnProvider.java` and the rest of the project compile independently.
3. If the Maven build or IDE previously produced `.class` files in `target/`, and only `LicenseServiceImpl.java` changed, the server can start from the **previous successful build's artifacts**.
4. Spring Boot's hot-reload (if enabled) may also use cached `.class` files for unchanged classes.
5. Jenkins `mvn clean compile` (full rebuild) would catch this — it starts from scratch.

---

## 5. Other ObjectMapper Patterns in LicenseServiceImpl.java

For context, there are **five** different ObjectMapper/ObjectWriter patterns used:
1. Line 515: `new ObjectMapper()` — plain Jackson (keypair listing)
2. Line 684–687: `new ObjectMapper()` + `JavaTimeModule` — ECC-encrypted license (download variant)
3. Line 1518: `LegacyLicenseJson.writer()` — **AES/CBC legacy encryption** ← THIS IS THE BROKEN ONE
4. Line 1629–1632: `new ObjectMapper()` + `JavaTimeModule` — ECC encryption variant
5. Line 1684: `new ObjectMapper().writer()` — plain writer (report)

Only the Line 1518 `getAesEncryptedLicense()` method uses `LegacyLicenseJson`.

---

## 6. Minimal Correction Options

### Option A: Restore `LegacyLicenseJson.java` (Recommended)
Copy the file from `feature/PDMAINT-2757-limas-date-issues` (commit `1322be62`) to the current branch.

**File:** `limas-service/src/main/java/com/kpit/limas/service/helper/LegacyLicenseJson.java`

```java
package com.kpit.limas.service.helper;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.ObjectWriter;
import com.fasterxml.jackson.databind.SerializationFeature;

public final class LegacyLicenseJson {
    private static final ObjectWriter WRITER;
    static {
        ObjectMapper mapper = new ObjectMapper();
        mapper.configure(SerializationFeature.FAIL_ON_EMPTY_BEANS, false);
        WRITER = mapper.writer();
    }
    private LegacyLicenseJson() { }
    public static ObjectWriter writer() { return WRITER; }
}
```

**Pros:** Minimal change, preserves intended legacy format behavior (no JavaTimeModule), consistent with PDMAINT-2757's intent.  
**Cons:** Does not merge into `development` unless PDMAINT-2757 merges first.

### Option B: Revert to original ObjectMapper (not recommended)
Remove the import and change line 1518 back to the pre-PDMAINT-2507 pattern:

```java
var mapper = new ObjectMapper();
mapper.registerModule(new JavaTimeModule());
ObjectWriter ow = mapper.writer();
```

**Pros:** Self-contained fix, no dependency on an external branch.  
**Cons:** Loses the intentional `JavaTimeModule` removal (legacy format). Changes serialization behavior — may break clients expecting the array date format. Undoes part of PDMAINT-2507's purpose.

### Option C: Cherry-pick `1322be62` onto the current branch
```bash
git cherry-pick 1322be62
```
**Pros:** Clean, preserves authorship, exact copy of the fix.  
**Cons:** Brings a commit from another feature branch's history. Already done in PDMAINT-2757.

---

## 7. Required Validation Before Commit

1. **Compilation:** `mvn clean compile` must pass without errors.
2. **Unit tests:** Verify `getAesEncryptedLicense()` serializes dates in the expected legacy array format (not ISO strings).
3. **Integration:** Confirm that license payloads encrypted with `encryptCbc()` can be decrypted by legacy LIMAS clients.
4. **Regression:** Verify the `encrypt()` → `encryptCbc()` change does not break any other callers of `AesEcnProvider.encrypt()`.
5. **Merge order:** If Option A is used, ensure `feature/PDMAINT-2757-limas-date-issues` merges to `development` first (or simultaneously) to avoid orphaned imports on `development`.

---

## 8. Unresolved Compatibility Risks

1. **Date serialization format change:** The removal of `JavaTimeModule` is intentional (legacy array format), but any new code that expects ISO-8601 date strings from `getAesEncryptedLicense()` will break. This is the *purpose* of the change, but it must be documented.

2. **Encryption algorithm change:** `AES/GCM` → `AES/CBC` is a deliberate downgrade for legacy compatibility. GCM provides authenticated encryption (tamper detection); CBC does not. Any security review of the license payload pipeline should acknowledge this trade-off.

3. **`development` branch also broken:** Since `LegacyLicenseJson.java` is missing from `development` too, Jenkins builds on `development` will also fail once a clean build is triggered. This is not just a feature-branch issue — it's a latent defect on the mainline.

4. **Coupling:** The serialization change and encryption change are in separate branches (PDMAINT-2507 for import + CBC, PDMAINT-2757 for the class file). Both must land together for the system to work. If only one merges, the system breaks.

---

## 9. Source File Inventory

| File | Path | Exists on current branch? |
|---|---|---|
| `LicenseServiceImpl.java` | `limas-service/src/main/java/.../impl/` | Yes |
| `AesEcnProvider.java` | `limas-service/src/main/java/.../enc/` | Yes |
| `LegacyLicenseJson.java` | `limas-service/src/main/java/.../helper/` | **NO** (only on PDMAINT-2757) |
| `Jenkinsfile` | `./` | Yes (modified for this branch) |
