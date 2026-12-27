# DraftCI 3.1 — AI-powered workflow story

**Tool:** JetBrains Junie CLI 26.12.2, Junie Lite (JetBrains AI), run by the entrant on her Mac on 26 December 2026. This was genuine coding-agent work; no claim of WebStorm or Air IDE development is made.

## Before
DraftCI 3.0 verified 20 legal pick/ban turns and the coach's own five-role assignment. Opponent feasibility was not represented in the rehearsal engine. The test suite had 36 passing tests.

## Task and AI-assisted development
The entrant instructed Junie to implement opponent-aware Fearless Draft rehearsal in `dist/sequence.mjs` and `dist/sequence-ui.mjs`, with optional opponent role pools, explicit unknown status, exact role matching, backward compatibility, and at least six regression tests. Junie was instructed to run tests and not commit or disclose credentials or raw GRID data.

Junie explored the existing source, established a baseline, added targeted tests, and then modified the sequence engine and UI. Its final captured task result reported three changed files and eight added regression tests. The session reported **3 minutes 42 seconds** for the task and **44 passing, zero failing tests**. The duration is the captured agent task duration, not an independently measured productivity speedup.

| Stage | Tests passing | Evidence |
|---|---:|---|
| Original baseline | 36 | Original test suite; Junie session baseline |
| Junie update | 44 | Captured Junie task result, then independently reproduced from exported patch |
| Reviewed release | 47 | Additional three targeted cross-team uniqueness regressions, independently run |

## Review and correction
The submitted patch was applied unchanged and all 44 tests passed independently. The review identified a subtle case: both teams could be individually feasible while requiring the same unpicked champion. An independent follow-up (not attributed to Junie) added a joint ten-role bipartite matching algorithm with required picks and cross-team uniqueness, explicit UI messaging for separate witnesses, and three tests covering rejection, reassignment, and the first failing turn. The final suite passed 47/47.

Patch SHA-256 (entrant-exported original Junie diff): `352e927417141bf77fcc1372c38519ef47cb1fecee2ccf1757ebe20acd149365`.

## Reproduce
From the public source repository, run `npm test` (Node.js 20+) and open `npm start` in another terminal. In Draft rehearsal, leave opponent pools blank to see the unknown state, then supply the five assumed opponent pools and run the policy suite. No account or secret is required to run DraftCI.

## Why it matters
A coach can distinguish a feasible own lineup from an unmodeled opponent, test both teams under supplied assumptions, and retain evidence of the first infeasible prefix. The AI agent accelerated a focused extension while preserving the existing interface. Tests and independent review remain essential; simulated role-pool coverage is not a forecast or professional coaching validation.
