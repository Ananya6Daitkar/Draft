# DraftCI — Test the Plan, Not Your Players
Category 2: League of Legends Macro Scouting & Draft Management System

## Inspiration
Hard Fearless Draft shrinks the champion pool game by game. A coach's strategy can seem viable until a particular combination of locks, bans and opponent picks makes five approved roles impossible. DraftCI applies continuous-integration thinking to draft preparation: make assumptions explicit, test the plan, inspect the failure, propose a coach-approved change, and verify again.

## What it does
DraftCI is a browser-local strategy workbench. It checks every bounded opposing ban/pick combination for the selected candidate set, proves role feasibility with an exact distinct assignment solver, reduces failed restrictions to an inclusion-minimal conflict, and visualizes shared / blocked role dependencies using Hall witnesses. A repair engine checks up to two coach-approved reserve additions. Draft rehearsal models all 20 tournament draft actions, both sides, and four deterministic opponent heuristics with earliest failure detection. Approved revisions are auditable and exportable. A consent-based timed study allows independent practitioners to evaluate the workflow.

## Data and methodology
Four GRID metadata aggregate opponent profiles are derived from the bounded first 1,799 game and 17,999 roster rows. No raw GRID files are distributed. The Team Liquid example combines real frequency aggregates with expressly hypothetical prior picks and role pools. The checkpoint suite goes from 129/133 to 133/133 feasible scenarios after two reserve additions; the separate full-sequence policy suite goes from 2/8 to 4/8 after one approved addition. These are deterministic model outputs, not probabilities or actual match outcomes. The suite is bounded; it does not model patch legality, opponent role comfort, all possible opponent branches or player performance.

## How it was built
Vanilla browser JavaScript ES modules, HTML/CSS, Node test runner, Python metadata aggregation, no server or API key required. 47 deterministic automated checks cover Fearless locks, exact assignment, minimal conflict, repair regression, full turn order and policy paths.

## JetBrains use — genuine Junie development
Junie CLI 26.12.2 with Junie Lite on the entrant’s Mac analyzed the existing repository, implemented optional opponent role pools, separate lineup feasibility and unknown-state messaging, and added eight regression tests. Its captured session reported 36/36 before and 44/44 after, in 3m 42s. Independent patch verification reproduced all 44 tests; an additional review corrected cross-team champion double-allocation and added three tests, resulting in 47/47. See the [workflow case study](JETBRAINS_WORKFLOW.md). No coach endorsement or match-win prediction is claimed.

## Links
Demo: https://draftci-strategy-lab.bronzyvine1024.chatgpt.site
Public repository: https://github.com/Ananya6Daitkar/Draft
YouTube demo: [add actual public video URL]
AI workflow case study: https://github.com/Ananya6Daitkar/Draft/blob/main/docs/JETBRAINS_WORKFLOW.md

## Limitations and next steps
No professional coach feedback has yet been collected. The timed usability study is ready to share. Real participant data, actual larger-scope match validation, and patch-specific roster checks are future evidence. No affiliation or endorsement by Cloud9, Riot or GRID is implied.

## 3.0 engineering update
Counterfactual War Room branches on ranked opponent actions (2–3 choices across 1–4 enemy turns), rolls out the complete sequence, and verifies hypothetical opponent role constraints. Default Team Liquid example: 0/16 to 8/16 eligible branches under the complete reserve portfolio. This compares re-simulated decisions, not a guarantee. A conditional series planner advances only feasible modeled games and locks both teams' selected picks. Exports a match-day brief and compares a greedy assignment baseline. 47 tests pass in the 3.1 release.

Chronological GRID held-out evaluation: 555 held-out picks across four teams, 112 covered by team top-12 vs 110 pooled. Mixed results and low absolute coverage mean frequencies are heuristics, not forecasts. No raw data is hosted. Do not claim strong prediction.
