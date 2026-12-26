# FUUB DX-1 | Single-agent workflow

One human starts one agent at a time. Never spawn workers, schedule another run or hand off automatically. Work through [PLAN.md](PLAN.md) in order until the user stops you, capacity runs low, a real blocker prevents progress or the queue is complete. A work package can span sessions. One session can finish several packages.

## Owner instruction for all agents · macOS

The owner plans to build macOS Standalone, VST3 and AUv2 locally on
their **Mac mini M4 on 27 December 2026**. No CI for this Mac build.
Do not start, retry or monitor a Mac CI build. Check the push triggers in
`.github/workflows/apple.yml` before pushing native changes to avoid
triggering it indirectly. Keep the Mac build pending until local results
are recorded. Other packages proceed independently.

## Resume before editing

1. Confirm the remote is dzwerg/FUUB-DX-1. Fetch origin, inspect status and recent commits on main and the active branch. Preserve any local edits. Do not reset, force push or discard someone else's work.
2. Read [HANDOFF.md](HANDOFF.md) on main, then read the current work branch's copy. Read [BX1.md](BX1.md), the current package in PLAN.md and issue #1. Check for newer commits than the handoff. If interrupted, inspect the diff and rerun checks before building on it.
3. Reuse the active branch. If it does not exist, branch from current main using work/wpNN. Check for an existing PR before opening another. If the previous PR merged, start the next unchecked package from updated main. If a reviewed PR is awaiting a required approval, report that dependency. Do not build an unrelated parallel branch.
4. Before implementation, push the branch with a brief HANDOFF update stating the exact next small change. Verify the remote is writable early. If blocked, report the failed operation and preserve progress.

## Work in recoverable steps

- Keep each change small enough to test and push in roughly 10–15 minutes. Push sooner after meaningful progress and before long builds. The five-hour usage limit can interrupt any operation without warning. Never rely on a final message or an exact countdown.
- Include updated HANDOFF.md with every checkpoint, preferably in the same commit as the code. Record current WP, branch, completed work, precise next action, commands and observed results, untested items and blockers. The commit containing that file identifies the snapshot. Verify the pushed SHA against the remote.
- Keep source, build scripts, tests, documentation and reproducible settings in Git. Use release assets for distributable binaries. Never commit credentials, private correspondence, third-party preset banks without permission, caches or dependency folders.
- Run the relevant tests before marking a step green. Mark incomplete checkpoints WIP on the work branch. Don't merge a failing build. No invented measurements or device claims. Document the browser, device and version where available.
- Use only original or appropriately licensed material. Review dependency and distribution terms before importing code. Keep hardware claims distinct from software approximations. No speculative claims about individuals. Leave the original IGNITE email unpublished until the user supplies and approves the text.
- Keep first-sound.html playable as the baseline. Prioritize the browser milestone. No forced rewrite or new framework before a measured need.
- At package completion, check the box in PLAN.md, update HANDOFF.md and open a PR to main with evidence. Merge only with authorization and passing required checks. If no merge authorization, keep dependent steps on the same active branch and update that PR. Never close #1 before its acceptance checks are met.
- At a planned stop, push and verify again. Reply in German with the branch, last pushed SHA, test results and next step. Do not ask the user to start a second concurrent session.
