# LIMAS 3.0 Automation — Jenkins Integration Report

**Date:** 2026-12-21  
**Branch:** `feature/limas-automation-jenkins-integration`  
**Repository:** LIMAS Backend Development  

---

## 1. Files Added or Modified

| File | Action | Location |
|------|--------|----------|
| `Jenkinsfile` | **Modified** | Repository root |
| `ansible/inventory.ini` | **Added** | `ansible/` (new directory) |
| `ansible/ansible-playbook.yml` | **Added** | `ansible/` (new directory) |

**No other files were touched.**

---

## 2. Exact Jenkinsfile Changes

### What was added (lines 49–60, inside `postReportingHook`):

```groovy
// ── LIMAS 3.0 Automation (feature branch only, dry-run) ───────
if (env.BRANCH_NAME == 'feature/limas-automation-jenkins-integration') {
    stage('LIMAS Automation - Dry Run') {
        echo "[LIMAS] Triggering dry-run on Windows VM ${env.BRANCH_NAME}"
        ansiblePlaybook(
            playbook: 'ansible/ansible-playbook.yml',
            inventory: 'ansible/inventory.ini',
            extras: 'limas_mode=dry-run',
            credentialsId: 'limas-windows-vm-credentials'
        )
    }
}
```

### What was preserved (unchanged):

- Full `postDeploymentHook` (Docker build, push, tagging — lines 11–40)
- Complete SonarQube block (lines 43–47): `withSonarQubeEnv('Sonar-DE')`, Maven `sonar:sonar` with all report paths
- All top-level pipeline parameters: `jenkinsAgentLabel`, `mavenId`, `jdkId`, `developmentBranch`, `opensourceScan`, `enableVulnerabilityCheck`, `enableLicenseComplianceCheck`, `cronSchedule`

### Execution order within `postReportingHook`:

1. SonarQube analysis runs (as before)
2. LIMAS automation runs **only if** `env.BRANCH_NAME == 'feature/limas-automation-jenkins-integration'`

---

## 3. Feature-Branch Execution Condition

```groovy
if (env.BRANCH_NAME == 'feature/limas-automation-jenkins-integration')
```

- **Exact match** on the full branch name — no wildcard, no `contains`, no `startsWith`
- On **any other branch** (`development`, `main`, other features), the LIMAS block is skipped entirely and silently
- Even on this feature branch, the playbook defaults to `dry-run` — the `full` mode cannot be triggered from the Jenkinsfile

---

## 4. Ansible Configuration Details

### `ansible/inventory.ini`

| Setting | Value |
|---------|-------|
| Host group | `limas_windows` |
| Target | `limas-vm` at `10.52.213.155` |
| Connection | `winrm` |
| Transport | `ntlm` |
| Port | `5985` |
| Scheme | `http` |
| Certificate validation | `ignore` (no TLS on HTTP) |
| Operation timeout | 120 s |
| Read timeout | 600 s |
| Automation root | `E:\limas-automation` |
| BAT runner | `run-limas-automation.bat` |

### `ansible/ansible-playbook.yml`

- **30 tasks** across preflight checks, dry-run/full execution, and summary
- Preflight checks: WinRM ping, directory existence (automation root, UI folder, Backend API folder), BAT runner existence, Node.js & npm availability
- Default mode: `dry-run` (safe — no tests execute)
- Full mode requires explicit `-e "limas_mode=full"` (not in Jenkinsfile)
- Unknown mode: explicitly rejected with clear error
- Async execution with 1-hour timeout, 15-second polling

---

## 5. Credential ID Requirements

| Credential ID | Purpose | Required Scope |
|---------------|---------|---------------|
| `limas-windows-vm-credentials` | Windows VM WinRM authentication | Jenkins Credentials store; must supply `ansible_user` and `ansible_password` to the `ansiblePlaybook` step |

The credential must exist in the Jenkins instance that runs this pipeline. The `ansiblePlaybook` step provided by `kpit-jenkins-pipelines@3.x.x-latest` (or the Jenkins Ansible plugin) is expected to populate `ansible_user` and `ansible_password` from this credential ID.

Credentials are **never hardcoded** in the inventory or playbook — they are passed at runtime by Jenkins.

---

## 6. Validation Results

| Check | Result |
|-------|--------|
| Current Git branch | `feature/limas-automation-jenkins-integration` ✓ |
| Only `Jenkinsfile` + 2 Ansible files changed | Yes (confirmed via `git diff --stat` and `git status`) ✓ |
| `ansible/ansible-playbook.yml` YAML syntax | Valid (parsed by `yaml.safe_load`) ✓ |
| `ansible/inventory.ini` key values | All present: IP, NTLM, port, paths ✓ |
| Feature-branch condition | Exact match on `BRANCH_NAME` ✓ |
| SonarQube block preserved | Confirmed in Jenkinsfile ✓ |
| `postDeploymentHook` preserved | Confirmed in Jenkinsfile ✓ |
| Jenkins credentials referenced securely | `credentialsId: 'limas-windows-vm-credentials'` ✓ |
| Dry-run mode enforced | `extras: 'limas_mode=dry-run'` ✓ |
| Full execution not triggerable | `limas_mode=full` absent from Jenkinsfile ✓ |
| No OAS2 references | Zero in both Ansible files ✓ |
| Ansible files match source | Inventory: identical. Playbook: identical except trailing newline ✓ |

---

## 7. Shared-Library / Integration Dependencies

### Resolved

- **`kpit-jenkins-pipelines@3.x.x-latest`**: The pipeline is a `kpitMavenPipeline`, and `postReportingHook` is a documented hook that is called after the build completes. The hook receives a `sonarCmd` parameter (unused in this pipeline — the hook runs its own explicit `mvn sonar:sonar` command).
- **`ansiblePlaybook` step**: Provided by the shared library or the Jenkins Ansible plugin. The step accepts `playbook`, `inventory`, `extras`, and `credentialsId`.

### Unresolved — Cannot Verify Without Runtime Access

1. **Does `postReportingHook` execute on feature branches?** The `kpit-jenkins-pipelines` shared library is not available locally. The hook's execution scope depends on the library internals. If the library gates reporting hooks to `development`/`main` only, LIMAS automation will not run on this feature branch regardless of the `if` guard.
2. **Does `ansiblePlaybook` propagate `credentialsId` correctly for WinRM?** The credential must map `ansible_user`/`ansible_password` to the inventory. If the shared library expects different variable names or a different mechanism, the playbook will fail at connectivity.
3. **Jenkins agent `linuxPune` must have Ansible installed.** The inventory uses `ansible.windows.win_ping` and `ansible.windows.win_command` — the `ansible.windows` collection must be available on the Jenkins agent.
4. **Jenkins agent must have network access to `10.52.213.155:5985`.**

### Recommendation

On first pipeline execution, verify:
- The `LIMAS Automation - Dry Run` stage appears in the build log
- The Ansible preflight checks run and report connectivity
- If the stage does not appear, `postReportingHook` may not fire on feature branches — a separate mechanism may be needed

---

## 8. What Was Not Done

Per the stop boundary, the following were **not** performed:
- No commit, push, or merge
- No pipeline execution
- No Ansible execution
- No automation test execution
- No modification of `development` branch or any other branch
- No modification of frontend Jenkinsfile, application code, UI/API automation frameworks, combined BAT runner, report generation, or Confluence integration
