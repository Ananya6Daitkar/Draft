# DraftCI — Test the Plan, Not Your Players

**An adversarial draft intelligence and verification workbench for professional League of Legends coaching.**

[Live demo](https://draftci-strategy-lab.bronzyvine1024.chatgpt.site) · [Methodology](#methodology) · [Coach validation](docs/COACH_VALIDATION.md) · [Submission checklist](docs/SUBMISSION_CHECKLIST.md)

> Cloud9 × JetBrains Sky's The Limit Hackathon 2026 · Category 2: Macro Scouting & Draft Management System.
> Independent project; not affiliated with or endorsed by Cloud9, GRID, or Riot Games.

### The problem
Fearless Draft makes earlier champion selections unavailable to both teams across a series. A draft plan can appear workable until an opponent ban/pick combination makes the coach's approved role pools incompatible. DraftCI brings continuous-integration principles to preparation: define the blueprint, crash-test it, inspect a failure, propose approved additions, and verify a revision.

### Try the live workbench
1. Open the [public demo](https://draftci-strategy-lab.bronzyvine1024.chatgpt.site).
2. Click **Try GRID-backed exercise** to load historical frequency aggregates and an explicitly hypothetical Game 3 blueprint.
3. Click a failed matrix cell. Inspect the unavailable choices, shared-role dependencies, Hall deficiency witness and inclusion-minimal conflict set.
4. Find a repair and compare the result. Approve the revision or restore the earlier strategy.
5. Reload the original GRID-backed exercise, open **War room**, compare the reserve portfolio, and inspect the simulated 20-turn draft branches.
6. Open **Series planner** and compare a conditional multi-game projection; export a match-day brief from War Room or a structured verification report.

## Verified engineering evidence

| Reproducible exercise | Original | Revised |
| --- | ---: | ---: |
| Synthetic checkpoint suite | 41/43 | 43/43 |
| GRID-backed hypothetical checkpoint suite | 129/133 | 133/133 |
| GRID-backed full sequence policy suite | 2/8 | 4/8 |
| GRID-backed War Room, default scarcity-pressure bounded search | 0/16 | 8/16 |

These are different deterministic test suites under explicit assumptions. They measure approved role feasibility, **not match win probability**. The GRID-backed examples combine real historical pick-frequency aggregates and hypothetical coach pools/prior selections; they are not actual match series. Portfolio comparisons re-simulate decisions, so identical branch ranks do not imply identical champion actions.

## Architecture

```mermaid
flowchart LR
  A[Coach blueprint] --> B[Fearless locks + role pools]
  B --> C[Checkpoint scenarios]
  B --> D[20-turn rehearsal]
  B --> E[Bounded enemy search]
  C --> F[Exact role matching]
  D --> F
  E --> F
  F --> G[Failure evidence]
  G --> H[Approved reserves]
  H --> C
  H --> E
  E --> I[Conditional series projection]
  G --> J[Verification report]
  I --> K[Coach brief]
```

| Module | Responsibility |
| --- | --- |
| `dist/engine.mjs` | Schema, Fearless history locks, exact matching, minimal conflict, reserve repair, certificate |
| `dist/sequence.mjs` | Standard 20-action sequence validation and deterministic policy rollout |
| `dist/war.mjs` | Bounded opponent decision tree, role constraints, conditional series planning, greedy baseline |
| `dist/war-ui.mjs` | Interactive War Room, series planner, match-day brief export |
| `dist/validation.mjs` | Local timed usability study, voluntary anonymous feedback export |
| `scripts/grid_profile.py`, `scripts/grid_holdout.py` | Reproducible local aggregate preparation and chronological holdout |
| `tests/` | 47 deterministic automated tests |

## Run locally

Requires **Node.js 20+** and **Python 3**. No dependencies, API keys or credentials required.

```bash
git clone https://github.com/Ananya6Daitkar/Draft.git
cd Draft
npm test
npm start
```

Open http://localhost:8080. The `dist/` folder may also be served as a static website. Local browser storage keeps plans, versions and consented research responses; raw files are not uploaded.

## Methodology

- **Fearless restrictions:** previous games lock both teams' selected champions. The checkpoint suite enumerates a baseline and ordered distinct opponent ban/pick pairs.
- **Exact constraint solving:** a backtracking bipartite role assignment verifies that all five roles have distinct approved champions. A Hall deficiency witness identifies when a set of roles has fewer available champions than roles.
- **Failure reduction:** deletion-based reduction returns an inclusion-minimal conflict set given the configured pools, not necessarily a minimum-cardinality one.
- **Repair:** bounded combinations of up to two explicitly approved reserve additions, limited to the first 18 eligible candidates, are evaluated against the same checkpoint suite. The coach approves revisions.
- **Full sequence:** standard tournament pick/ban order, 20 actions; the branch engine expands 2–3 ranked opponent choices across 1–4 enemy turns, then deterministic rollout. Hypothetical enemy role models exclude incompatible paths instead of crediting impossible lineups.
- **Opponent-aware rehearsal (3.1):** optional role pools model both teams; a joint bipartite matching over ten distinct champions prevents double allocation. Without supplied opponent pools, opponent viability is unknown.
- **Series projection:** conditional feasible selected paths carry forward both teams' picks. Stops at first infeasible modeled game. Assumes illustrative side alternation; not exhaustive series optimization.
- **Benchmark:** fixed role-order first-available assignment vs exact matching is an algorithmic baseline, not measured spreadsheet time savings.

## Official GRID data and historical validation

The bundled public aggregate profiles (no raw rows) are derived from a bounded first 1,799 game rows and 17,999 roster rows of the [official GRID starter](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter). The data page contains four team profiles and chronological holdout metrics. The latest approximately 20% of series for each team were held out; train rows predate the first held-out game and test series are excluded.

| Team | Test picks | Team top-12 covered | Pooled top-12 covered |
| --- | ---: | ---: | ---: |
| Cloud9 Kia | 160 | 30 | 32 |
| FlyQuest | 140 | 31 | 25 |
| Team Liquid Honda | 155 | 25 | 29 |
| Shopify Rebellion | 100 | 26 | 24 |
| **Total** | **555** | **112 (20.2%)** | **110 (19.8%)** |

Mixed results and limited coverage mean frequency is a prioritization heuristic, not a strong predictor. This is not validation of match results or coach preferences. No raw GRID records are included. Download separately under the original data license and run:

```bash
python scripts/grid_profile.py --data-dir ../stl-hackathon-2026-grid-starter --team-id TEAM_ID --before 2026-01-01 --out private-data/profile.json
python scripts/grid_holdout.py --data-dir ../stl-hackathon-2026-grid-starter --out private-data/holdout.json
```

## JetBrains workflow and submission status

DraftCI 3.1 includes genuine JetBrains Junie CLI development (26.12.2, Junie Lite, on the entrant's Mac). Junie implemented optional opponent role pools, explicit unknown status, and eight regression tests: 36 → 44 passing. The exported patch was independently applied and all 44 tests passed. A subsequent independent review added a joint ten-champion matching safeguard and three regression tests (47/47 passing). See the [AI workflow case study](docs/JETBRAINS_WORKFLOW.md) for the exact division of work, reproducibility steps, timing and limitations. Professional coach research and the public YouTube demo remain pending; [validation protocol](docs/COACH_VALIDATION.md) and [demo script](docs/DEMO_SCRIPT.md) are included.

## Limitations

Bounded simulations do not exhaust opponent strategies or predict wins. Player comfort, patch eligibility, pass bans and tactical composition strength require further coach validation. Real professional participant feedback has not been collected. Only coach-provided assumptions are used in role models.

## References

- [Hackathon official rules](https://cloud9.devpost.com/rules)
- [Submission specifics](https://cloud9.devpost.com/details/submission-specifics)
- [Official Fearless Draft explanation](https://lolesports.com/en-US/news/lol-esports-in-2025)
- [Tournament draft sequence](https://wiki.leagueoflegends.com/en-us/Tournament_draft)
- [GRID starter and data terms](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter)

## License
Original code is [MIT licensed](LICENSE). Official GRID data is separately licensed and not included, except permitted derived aggregates.
