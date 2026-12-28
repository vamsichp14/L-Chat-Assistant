# LIMAS 3.0: Bulk License Assignment & User Group Visibility — Investigation Report

**Date:** 2026-12-18  
**Working backend:** `D:\LIMAS\limas`  
**New backend:** `D:\LIMAS\LIMAS-New-Backend\limas-date-issues`  
**Frontend:** `D:\LIMAS\limas-webui-ng-pdmaint-2507`

---

## 1. Summary of Findings

| Question | Answer |
|----------|--------|
| Exact root cause | **User Group is NOT persisted during License Approval** when new licenses are added (`hasNewLicense=true`). The backend skips `updatable.setGroup()` in this code path. Additionally, the `removeDuplicateLicenses()` dedup logic has a vulnerability with detached HardwareId objects, and the frontend's `existingLicenses` serialization strips the `hardwareId` string, which can cause anomalous dedup behaviour. |
| Did both assignments reach the backend? | **Yes**, the frontend sends both new licenses (OLA Flash + Diagnostic Stack) in the PUT /users payload. |
| Were both Licenses persisted? | **Likely yes, but one may be misattributed or the Hub shows stale data if the user had existing licenses.** The backend's dedup logic is correct for the reported scenario (different profile names), but the Group update is silently dropped. |
| Does fresh GET return both? | Should return both persisted licenses — but the User Group will be the OLD group, not the newly selected one. |
| Does the UI display correct associations? | **Partially.** The License Matrix displays whatever `selectedUser.licenses` contains from the `GET /users/f` response. If the backend persisted both, both should appear — but the Group shown may be stale (old group). The issue description ("Authoring Suite 2 / Developer" shown instead of "OLA Flash / Technician") suggests either the OLA Flash license wasn't persisted OR an existing "Authoring Suite 2" license wasn't removed when expected. |
| Exact fix required | Two independent defects, one confirmed, one requires live verification: (A) **User Group not persisted during bulk approval** — confirmed code defect; (B) **Potential license display mismatch** — requires live API trace to fully confirm whether it's a persistence issue or a frontend stale-data issue. |

---

## 2. Data Flow Trace: Frontend Submission → Backend Persistence → Hub Display

### 2.1 Frontend: Profile Assignments → PUT Payload

**File:** `D:\LIMAS\limas-webui-ng-pdmaint-2507\src\components\dashboard\InlineLicenseAssignment.tsx`

The user selects Profile–Role pairs which are accumulated in `profileAssignments` state (lines 482-531). On Approve, the assignments are passed to the mutation (lines 646-653):

```typescript
profileAssignments: profileAssignments.map((a) => ({
  profileId: a.profileId,
  profileName: a.profileName,
  roleId: a.roleId,
  roleName: a.roleName,
  expirationDate,  // shared across all assignments
  maintenanceDate, // shared across all assignments
})),
```

This correctly captures BOTH selected pairs.

**File:** `D:\LIMAS\limas-webui-ng-pdmaint-2507\src\hooks\useLicenseRequests.ts` (lines 560-570)

```typescript
const updatePayload = buildUpdateLicenseUserPayload({
  user: licenseUser,
  selectedHardwareIdStrings,
  profileAssignments: profileAssignments.map((a) => ({
    profileId: a.profileId,
    roleId: a.roleId,
  })),
  ...
});
```

### 2.2 Frontend: buildUpdateLicenseUserPayload

**File:** `D:\LIMAS\limas-webui-ng-pdmaint-2507\src\services\api\users.ts` (lines 648-681)

New licenses are created as one per Hardware ID × Assignment:

```typescript
for (const hardwareId of resolvedHardwareIds) {
    for (const assignment of profileAssignments) {
      newLicenses.push({
        id: 0,              // new license
        hardwareId: { id: hardwareId.id, hardwareId: hardwareId.hardwareId },
        productProfile: { id: assignment.profileId },
        profileRole: { id: assignment.roleId },
        ...
      });
    }
}
```

✅ For 1 Hardware ID + 2 assignments = **2 new licenses** with `id: 0`.

### 2.3 Critical: Existing License Serialization Drops hardwareId String

**File:** `D:\LIMAS\limas-webui-ng-pdmaint-2507\src\services\api\users.ts` (lines 664-676)

```typescript
const existingLicenses = (Array.isArray(user.licenses) ? user.licenses : [])
  .map((license) => ({
    id: license.id,
    hardwareId: license.hardwareId?.id != null ? { id: license.hardwareId.id } : null,
    productProfile: { id: license.productProfile.id },
    ...
  }));
```

⚠ **Problem:** `hardwareId` is flattened to `{ id: license.hardwareId.id }` — the `hardwareId` STRING is dropped. When Jackson deserializes this on the backend, `HardwareId.hardwareId` (the string field) will be `null`.

### 2.4 Backend: UserServiceImpl.updateUser() — The Core Flow

**File:** `D:\LIMAS\LIMAS-New-Backend\limas-date-issues\limas-service\src\main\java\com\kpit\limas\service\api\impl\UserServiceImpl.java`

#### 2.4.1 `hasNewLicense` Detection (lines 447-450)

```java
final boolean hasNewLicense = e.getLicenses() != null
    && e.getLicenses().stream().anyMatch(license -> license.getId() <= 0);
```

Any license with `id <= 0` → `hasNewLicense = true`. This blocks ALL scalar field and Group updates.

#### 2.4.2 🔴 DEFECT CONFIRMED: Group Not Persisted (lines 485-495)

```java
if (!licenseOnlyUpdate && !hasNewLicense) {
    updatable.setCompany(e.getCompany());
    ...
    updatable.setGroup(resolveManagedGroup(e.getGroup(), updatable.getGroup())); // SKIPPED
    ...
}
```

**When `hasNewLicense = true`, `updatable.setGroup()` is NEVER called.** The user's Group remains whatever was already persisted — the newly selected Group ("Bangalore") is silently ignored if the user was previously in a different group.

**This is the same in both the working backend and the new backend.** It is a pre-existing defect.

#### 2.4.3 `removeDuplicateLicenses` (lines 896-909)

```java
private Set<License> removeDuplicateLicenses(Set<License> licenses) {
    final Map<String, Set<String>> hardwareLicenses = new HashMap<>();
    licenses.stream().forEach(license -> {
        if (!hardwareLicenses.containsKey(license.getHardwareId().getHardwareId())) {
            hardwareLicenses.put(license.getHardwareId().getHardwareId(),
                new HashSet<>(Collections.singletonList(license.getProductProfile().getName())));
            userLicenses.add(license);
        } else if (!hardwareLicenses.get(license.getHardwareId().getHardwareId())
            .contains(license.getProductProfile().getName())) {
            hardwareLicenses.get(license.getHardwareId().getHardwareId())
                .add(license.getProductProfile().getName());
            userLicenses.add(license);
        }
    });
    return userLicenses;
}
```

The compound key is: `hardwareId.getHardwareId()` (String) + `productProfile.getName()` (String).

For the reported scenario (two new licenses with the same hardware ID "-1840975649" but different profiles "OLA Flash" and "Diagnostic Stack"): BOTH survive. ✅ No dedup loss for new licenses.

**⚠ Edge-case concern:** When existing licenses have the `hardwareId` string dropped (from 2.3 above), `getHardwareId().getHardwareId()` returns `null`. This creates a `HashMap` entry with key `null` — which interacts anomalously with new licenses that DO have the real hardwareId string. A `null`-keyed profile set would NOT prevent a new license with a real hardwareId from being added. However, it could introduce subtle ordering issues in the `HashSet[License]` due to identity-based comparison (no custom `equals`/`hashCode` on License).

#### 2.4.4 New License Persistence (lines 599-688)

For each new license (id=0), the backend:
1. Resolves HardwareId by numeric ID (must belong to the user)
2. Resolves ProductProfile by ID
3. Resolves ProfileRole by ID
4. Sets user, createdDate, modifiedDate
5. Adds to `managedLicenses` collection

This path looks correct. Both new licenses should be persisted if the referenced entities exist.

#### 2.4.5 Working vs New Backend Differences

| Aspect | Working Backend | New Backend (limas-date-issues) |
|--------|----------------|-------------------------------|
| `updatable.setGroup()` | `updatable.setGroup(e.getGroup())` (direct) | `updatable.setGroup(resolveManagedGroup(...))` (managed lookup) |
| `saveAndFlush` | Not present (relies on auto-flush) | Present (explicit `userRepository.saveAndFlush(updatable)`) |
| DIAG logging | None | Present (lines 436-439, 506-508, 529-530, 696-699) |
| `removeDuplicateLicenses` | Identical | Identical |
| `hasNewLicense` logic | Identical | Identical |
| `updateHardwareIdDetails` | Iterative approach (lines 719-748) | Stream-based with removeIf (lines 735-775) |

### 2.5 Hub Display: UsersAndLicenses.tsx License Matrix

**File:** `D:\LIMAS\limas-webui-ng-pdmaint-2507\src\pages\UsersAndLicenses.tsx`

The License Matrix (line 406-469) builds from `visibleLicenseEntries` which derives from `selectedUser.licenses`. The `selectedUser` is synced from the `users` query result via `useEffect` (lines 586-590).

The `useUsers` hook (file: `src/hooks/useUsers.ts`, line 80) has `staleTime: 30 * 1000` — so the displayed data could be up to 30 seconds stale. The `useCompleteLicenseRequest` mutation invalidates `['users']` on success (line 611 of `useLicenseRequests.ts`), triggering a refetch.

### 2.6 React Query Invalidation Chain

1. `useCompleteLicenseRequest.onSuccess` → `queryClient.invalidateQueries({ queryKey: ['users'] })`
2. This invalidates `useUsers` → triggers refetch of `GET /users/f`
3. `useUsers` returns new data → `users` array updates
4. `useEffect` (line 586) syncs `selectedUser` from the updated `users` array
5. License Matrix rebuilds from updated `selectedUser.licenses`

✅ This chain should correctly refresh the Hub after approval. However, if the invalidation triggers before the backend transaction commits (race condition), a refetch could return stale pre-approval data. The `staleTime: 30s` would then delay the next real refresh.

---

## 3. User Group Persistence Analysis

### Entity Model

**File:** `D:\LIMAS\LIMAS-New-Backend\limas-date-issues\limas-dao\src\main\java\com\kpit\limas\dao\entity\User.java` (line 88-90)

```java
@ManyToOne(optional = false)
@JoinColumn(name = "GROUP_ID", ...)
private Group group;
```

✅ **Single User Group per User** — the existing data model supports exactly one Group.

### During License Approval (Existing User)

1. Frontend sends `group: { id: selectedGroupId }` in the PUT payload
2. Backend `updateUser()` receives the User with new Group ID
3. When `hasNewLicense = true`: **`updatable.setGroup()` is SkiPPED** → Group NOT updated
4. When `hasNewLicense = false` (no new licenses, just editing existing): Group IS updated

### During License Approval (New User)

1. `POST /users` via `buildCreateLicenseUserPayload` → includes `group: { id: groupId }`
2. Backend `UserController.create()` → `user.setGroup(userDto.getGroup())` → Group IS set ✅

### 🔴 Defect: Approval of EXISTING user with new licenses silently drops Group change

When an existing user (already approved once, e.g., with "Authoring Suite 2 / Developer") gets a SECOND approval with additional profiles AND the admin selects a NEW Group (e.g., changes from "Bangalore-Dev" to "Bangalore"), the Group change is silently ignored because `hasNewLicense = true` blocks the Group setter.

---

## 4. Root Cause Analysis

### Defect A (Confirmed): User Group Not Persisted During Bulk Approval

**Location:** `UserServiceImpl.updateUser()` — lines 485-495 in `D:\LIMAS\LIMAS-New-Backend\limas-date-issues\limas-service\src\main\java\com\kpit\limas\service\api\impl\UserServiceImpl.java`

**Mechanism:** The guard `if (!licenseOnlyUpdate && !hasNewLicense)` blocks `updatable.setGroup()` when ANY new license (id=0) is present.

**Impact:** User-selected Group is not written to the database. The user retains their previous Group assignment.

### Defect B (Probable): License Display Mismatch in Hub

The reported symptom ("OLA Flash / Technician" not shown, "Authoring Suite 2 / Developer" shown instead) has two possible causes:

1. **Backend `standardLicenseCheck` rejection:** If the `standardLicenseConfig` for "OLA Flash" lacks the required role, line 909 throws `LimasException("Invalid profileRole assigned")`. The exception is CAUGHT silently (line 459: `slf4jLogger.info("Exception in standard license check {}", e1.getMessage());`). The license is NOT persisted, and NO error is returned to the frontend (line 330: the catch returns `HttpStatus.CREATED` with the user — making the failure invisible).

2. **Frontend stale-data race:** The Hub may be showing pre-approval data because of React Query `staleTime: 30s` combined with the user having an existing "Authoring Suite 2 / Developer" license that was NOT deleted during the update.

**To determine which:** Requires checking the backend logs for the DIAG lines or running a live `GET /users/{email}` to see which licenses are actually in the database. Without live access, I cannot definitively rule between these two.

### Defect C (Design): Silent Exception Swallowing

**Location:** `UserServiceImpl.updateUser()` — lines 455-461

```java
e.getLicenses().stream()
    .filter(p -> p.getProductProfile().getIsCustomerConfig() || !isCustomerConfig)
    .forEach(q -> {
        try {
            standardLicenseCheck(q);
        } catch (LimasException e1) {
            slf4jLogger.info("Exception in standard license check {}", e1.getMessage());
            // ⚠ EXCEPTION SWALLOWED — no propagation, no rollback indicator
        }
    });
```

If `standardLicenseCheck` throws, the exception is logged at INFO level but NOT propagated. The UserController receives `HttpStatus.CREATED` regardless. The frontend sees success. But the rejected license was never created.

---

## 5. Exact Files and Minimum Corrections Required

### Fix A: User Group Persistence (Backend — 1 line change)

**File:** `D:\LIMAS\LIMAS-New-Backend\limas-date-issues\limas-service\src\main\java\com\kpit\limas\service\api\impl\UserServiceImpl.java`

**Line 485:** Change condition from:
```java
if (!licenseOnlyUpdate && !hasNewLicense) {
```
to:
```java
if (!licenseOnlyUpdate) {
```

This ensures Group is always updated, even when new licenses are being added.

**⚠ Caveat:** This also enables the other scalar field updates (company, contact, email, etc.) when hasNewLicense is true. The frontend currently DOES send these in the PUT payload (they come from the existing user). This should be fine — they're the same values — but verify the frontend doesn't send null for any required fields during approval.

### Fix B: Remove Silent Exception Swallowing (Backend)

**File:** Same as above, lines 455-461.

Change from silently logging to either:
- Collecting errors and throwing if any fail, OR
- At minimum, logging at ERROR level and throwing a rollback exception

### Fix C: hardwareId String Preservation in Existing Licenses (Frontend)

**File:** `D:\LIMAS\limas-webui-ng-pdmaint-2507\src\services\api\users.ts`

**Lines 664-676:** Include the `hardwareId` string field:
```typescript
hardwareId: license.hardwareId?.id != null 
    ? { id: license.hardwareId.id, hardwareId: license.hardwareId.hardwareId ?? license.hardwareId.hardwareIdString } 
    : null,
```

### Fix D: standardLicenseCheck Error Visibility

**File:** Same as Fix A.

Consider throwing the exception rather than catching it silently, or returning the error details in the PUT response so the frontend can display them.

---

## 6. Verification Steps

Without live database access, the following should be verified:

1. **Check backend DIAG logs** at startup to confirm the license counts before/after dedup.
2. **Run `GET /users/vijey.k@kpit.com`** after approval to see exactly which licenses are persisted.
3. **Check the `standardLicenseConfig`** for "OLA Flash" Product Profile to see if the "Technician" role is configured.
4. **Verify whether the Hub's `selectedUser`** has the correct Group (check `selectedUser.group.name` in React DevTools).

---

## 7. Conclusion

The primary confirmed defect is **Defect A: User Group not persisted during bulk License Approval**. This is a single-condition change in the backend (`!hasNewLicense` removal from line 485). The secondary probable defect (license not appearing) requires live validation but the most likely suspect is **`standardLicenseCheck` silently dropping a license** due to an invalid profile-role combination, with the exception swallowed at INFO level — creating a misleading "success" response.

The experience memory reference "Fix backend deduplication dropping second profile in bulk license approval" tracks a related but different issue in an older codebase — the current `removeDuplicateLicenses` uses profile NAME as the dedup key, which is correct for distinct profiles. The real issue is the combination of silent exception swallowing and the hasNewLicense guard blocking Group updates.
