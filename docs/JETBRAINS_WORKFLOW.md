# Required JetBrains development and optional AI workflow bonus
Current source was built and tested in the available coding workspace, not JetBrains. No JetBrains tools are installed in this environment. Do not represent current implementation as JetBrains-assisted.

## Meaningful next engineering task (recommended)
In WebStorm or IntelliJ IDEA, add an optional opponent role-pool model to the sequence verifier: validate that a completed opponent lineup also has five distinct configured approved roles, without imposing a role assignment on unknown opponent data. Add tests for feasible opponent assignment, duplicated flex constraints and unknown roles. Update the UI to distinguish opponent-model assumptions from results. This is a substantive enhancement to the existing project, not merely opening the IDE.

1. Open the source directory in WebStorm (or IntelliJ IDEA with JavaScript support). Configure Node 20+ and Python 3.
2. Run npm test in the IDE terminal. Use the debugger to inspect constrainedMatch(), the firstFailure trace, or Hall witness. Save actual test output.
3. If available, use JetBrains Air or Junie to propose the task. Review the diff, correct mistakes, and run the new tests. Save redacted evidence of actual activity: tool version, prompt, diff, test run and commit.
4. Commit meaningful changes from the IDE. Keep any safe .idea, .air or .junie project configuration selectively; exclude user-specific state and credentials.
5. Make a public GitHub repo with MIT license, README and source. Deploy the updated demo and ensure judges can open it.

## Bonus case-study template
- Before: what was missing and why it mattered.
- AI/IDE task: exact tool and actual instruction.
- Output: what was generated, what was incorrect, and human review.
- Verification: actual test counts, elapsed time if measured, meaningful commit URL.
- Result: concrete improvement to coach workflow.
- Screenshots/video: actual tool evidence only; redact sensitive data.

Only describe steps that were genuinely performed. Do not upload restricted GRID raw data to agents or repos.
