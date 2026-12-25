# FUUB DX-1 | Resume here

**WP01 complete · work/wp01** based on main 52adac0. Keep dependent work on this branch while the PR is open. No merge authorization. Issue #1 remains open.

**Done** — Added loopback server and eight headless Chrome tests with real Web Audio offline rendering. Documented the unchanged baseline, gaps and listening checklist in TESTING.md. first-sound.html is untouched.

**Evidence** — node tests/run.mjs passed 8/8 on Windows, Node 24.20.0 and Chrome 159.0.8154.113. RMS A/B/blend 0.04074/0.03989/0.02942. No stuck samples. Chrome exited early inside the restricted sandbox, passed with normal process permissions.

**Next change** — Open or update the PR, then WP02 on this branch. Start a responsive index.html from the baseline with an explicit audio start/retry state and test rejected starts. Cover visibility, interruption, pointer capture/cancel, multi-touch and key release.

**Pending** — Physical listening, iPad and authorized HTTPS destination. DSP licensing is deferred to WP04.
