# DraftCI — 3 minute demo (record actual working UI)
0:00–0:20 — Problem: in a Fearless series, prior picks disappear for both teams. A planned lineup can silently fall apart after targeted restrictions. DraftCI verifies plans before match day.
0:20–0:42 — Click Try GRID-backed exercise. Explain real historical pick frequencies versus hypothetical coach pool/history. Show 129/133 feasibility results; not win prediction.
0:42–1:12 — Select a red cell; show the Jungle dependency graph, unavailable Vi/Jarvan IV from preceding games, Xin Zhao and Pantheon from simulated restrictions. Show the minimal conflict explanation and Hall witness.
1:12–1:40 — Find strategy repair. Show exact before/after (129/133 → 133/133), coach approval, version history and export.
1:40–2:10 — Reload the original GRID-backed exercise before switching to Draft rehearsal. Run eight policy paths. 2/8 pass; click failed path, inspect the first failing action on the 20-turn timeline. Find sequence repair (2/8 → 4/8). Do not imply all scenarios pass.
2:10–2:30 — Explain the exact role-matching solver, Hall witness, deletion-based conflict reduction, bounded repair and deterministic policies. Show the actual 47 automated tests.
2:30–2:45 — Show actual JetBrains development evidence showing Junie’s genuine 36-to-44 test improvement and the subsequent 47-test review, and actual anonymous coach validation only if collected. Do not claim either before completion.
2:45–3:00 — Close: “Test the plan, not your players. DraftCI turns draft preparation into a verifiable, coach-owned workflow.” Show public demo and public repository.

Re-record values if the code changes. No fake coach quotes, timestamps or usage statistics. The final video must be publicly hosted on YouTube.

## Updated 3.0 signature segment
Replace the middle rehearsal segment with the War Room: load original GRID-backed exercise, open War Room, run bounded search, select a failed branch, review role assumptions and compare the entire coach-approved reserve portfolio. Actual default search 0/16 → 8/16 eligible paths; select revised path, inspect actions, export match-day brief. Series planner shows conditional stopping points. Keep the distinct checkpoint comparison and clarify that these are separate tests.
