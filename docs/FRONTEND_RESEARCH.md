# DraftCI frontend research and design decisions

## Evidence
- [Cloud9's prior hackathon retrospective](https://cloud9.gg/case-study/jetbrains-hackathon/) emphasizes product design and staff usability, not mere proof of concept.
- [GitHub workflow visualization](https://docs.github.com/en/actions/how-tos/monitor-workflows/use-the-visualization-graph) demonstrates an engineering pattern: inspect execution structure, isolate failure, then debug. We use this pattern conceptually, not its interface.
- [TeamCity build results](https://www.jetbrains.com/help/teamcity/build-results-page.html) separates failed tests, expected/actual details, and historical results. DraftCI translates this into a scenario list, inspector and revision history, with original visual design.
- [DraftBook](https://draftbook.lol/) supports branching draft plans. Our product must differentiate through automated constraint tests and repair verification, not just a draft tree.
- [Official competition requirements](https://cloud9.devpost.com/details/submission-specifics) call for a usable draft preparation capability.

## Decisions
- Coach workbench rather than landing page: visible actionable test results at first load.
- Visual hierarchy: plan context > four computed metrics > filtered scenario list > evidence inspection > repair proposal.
- Persistent case selection and results with role assignment evidence and reduced conflict set.
- A dedicated blueprint editor instead of a settings-heavy chart wall.
- Version comparison and explicit coach approval, never silently change a plan.
- Dark navy and high-contrast text, blue action affordances, semantic green/red state labels, responsive layouts, no game artwork.
- No fabricated live metrics. Synthetic fixture is explicitly marked and users can import local data.
- Cinematic motion is limited to transitions and actual testing feedback; does not obscure working controls.
- This is a purpose-built prototype, not a copy of a proprietary software UI.

## Validation targets
Measure time to locate a failure, interpret the conflict, approve a repair, and export evidence. Check mobile and desktop layout, keyboard access, contrast, and destructive reset confirmation. Professional usability needs actual participant testing before claiming impact.
