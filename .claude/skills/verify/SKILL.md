---
name: verify
description: Verify a code change in this repo before calling it done. Use after any coding work (feature, bug fix, refactor, dependency or config change) in the extension or the marketing site, and before committing, pushing, or reporting that something works.
---

# Verify

Do not report a change as working until these steps are done. If one cannot run, say which and why.

## 1. Run the checks

From the repo root:

```bash
bash .claude/skills/verify/verify.sh        # extension: typecheck, unit tests, both builds, e2e
bash .claude/skills/verify/verify.sh web    # marketing site: typecheck and build
```

Run the one that covers the files you changed, or both. Run `pnpm install` first if `node_modules` is missing. Docs-only changes need neither. On failure the script prints the end of the failing log and exits non-zero.

## 2. Prove the behavior

Passing checks only cover what is already tested.

- Behavior the user can see: add or update a test in `e2e/` that performs the real steps (hover, shortcut, type, Enter) and checks the result, such as the clipboard text.
- Logic in `lib/`: add or update the unit test next to it.
- Bug fix: confirm the new test fails without the fix.
- Visual change: take a screenshot and look at it.

Then read `git diff` once for leftovers, unrelated edits, and README or CONTRIBUTING steps that are now wrong.

## 3. Handle failures

- Never skip, loosen, or delete a test to get a pass. Change a test only when the requested behavior changed.
- Before calling a failure pre-existing, reproduce it on the unmodified code in a separate `git worktree`.
- Known: `collects a batch and copies a prompt` expects a `2.5px` border and gets `2px` on a 1x display. It is only this issue if that is the sole failed assertion. The test stops there, so rerun it on a 2x display (Chromium flag `--force-device-scale-factor=2`) to cover the rest.
- E2E tests that press the shortcut twice must wait more than 300 ms between presses. `lib/toggle.ts` drops faster repeats.

## 4. Report

State what ran and the result, any failure with its output, and what was not tested. E2E covers Chromium only. For Firefox, only the build is checked, so point to the manual checklist in `CONTRIBUTING.md` when the change could behave differently there.
