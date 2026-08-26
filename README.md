# TestFlow AI - AI-assisted QA automation prototype

A compact, browser-based prototype for the assessment workflow: acceptance criteria → test cases → human approval → Playwright generation → execution-failure analysis.

## Run it

1. Open a terminal application.
2. Move into the project folder. The path below is an **example only**—replace it with the location where you saved or cloned `testflow-ai`:

```bash
cd /Users/your-user-name/Documents/testflow-ai
```

3. Start the local web server:

```bash
python3 -m http.server 4173
```

4. Copy `http://localhost:4173` from this README, paste it into any browser's address bar, and press Enter.
5. Keep that Terminal window open while using the prototype. Press `Ctrl+C` (or Cmd+C) there when you want to stop the server.

## Architecture overview

The project has two independent, local-only parts. The browser prototype demonstrates the QA workflow; the Playwright demo provides an executable login application and its automated tests. There is no backend service, database, LLM API, or persistent storage in this MVP.

```mermaid
flowchart LR
  User[User] --> UI[Browser prototype\nindex.html + app.js]
  UI --> Memory[In-memory review state]
  UI --> Report[Representative execution report\nand AI analysis]

  Tests[Playwright test suite] --> POM[Page objects and fixtures]
  POM --> Demo[Local login demo server]
  Tests --> Artifacts[HTML report and failure artifacts]
```

| Area | Responsibility | Main files |
| --- | --- | --- |
| Browser prototype | Collect criteria, generate and review cases/code, and display a representative report. | `index.html`, `app.js`, `styles.css`, `overrides.css` |
| Executable demo app | Serve the local Login UI and mock Login API used by the tests. | `playwright-demo/server.mjs` |
| Test automation | Define tests, reusable page/API helpers, fixtures, and test data. | `playwright-demo/tests/` |
| Test configuration | Configure the test server, browser behavior, reporting, and optional environment variables. | `playwright-demo/playwright.config.ts`, `.env.example` |


## What is implemented vs mocked

- Structured UI and API test-case generation for the Login feature from the provided Acceptance Criteria.
- Addition of manual UI/API test cases.
- Individual edit, approve, and reject review controls. Supports only title edits for now.
- Manual intervention for code approval/rejection. 
- Playwright TypeScript suite generation for approved cases. Generates usable code for the pre-defined scenarios. For the manual additions, a placeholder code will be added. 
- A representative execution report with a failed test. This is a mock report. 
- Failure classification with category, confidence, explanation, and evidence. This is a mock summary. 

## Executable default Login tests

`playwright-demo/` contains a self-contained Login application and executable Playwright suite for the five default acceptance criteria.

1. Open a terminal application.
2. Move into the `playwright-demo` folder inside the project. If you completed the previous **Run it** steps and are already in the project folder, use:

```bash
cd playwright-demo
```

If you start from a new terminal window instead, first move to your own local `testflow-ai` folder (using your actual path), then run `cd playwright-demo`.

3. Install the project dependencies:

```bash
npm install
```

4. Install the Playwright browser binaries:

```bash
npx playwright install
```

5. Run the complete test suite:

```bash
npm test
```


The test command starts the local Login demo server automatically, runs the five tests, and prints the results in the terminal. In the prototype UI, approving any combination of the five default cases generates only the matching executable test blocks. Approved manual cases keep the same Playwright structure, navigate to Login, and pass on the visible submit control while preserving the user-provided scenario and expected result as TODO comments.

The suite uses page/API fixtures, a Login Page Object Model, HTML reporting, and failure-only screenshots/videos. 

## Approach and Design decisions

This MVP is intentionally deterministic and local-first: it can be demonstrated without an API key, external service, or database. The workflow keeps human review as a gate—only accepted test cases create scripts, and only accepted code blocks enter the approved suite. The browser prototype and the executable Playwright demo are separate so the workflow can be demonstrated without claiming that the UI runs real tests in real time.

The five default Login scenarios use realistic executable Playwright code. Manually added scenarios deliberately use a structured placeholder: they retain the user’s scenario and expected result as comments, but require application-specific interactions and assertions after review.

## Assumptions and limitations

- The executable tests target the included local Login demo and its test IDs; they must be adapted for a real application.
- Browser prototype data exists only in memory, so refreshing the page resets cases, approvals, and generated code.
- The **Run approved tests** action displays a representative report; it does not launch a browser test run from the UI.
- Failure analysis is a fixed sample classification, not a live analysis of execution artifacts.
- The MVP focuses on one feature and excludes authentication, persistence, queues, CI integration, and real-time test execution.

## How AI is used

AI was used as a collaborative development assistant while building this MVP; the running browser prototype does not make live LLM or API calls. The work began by analyzing the assessment requirement and agreeing on a basic working model before adding enhancements in small, reviewable increments.

The iterative workflow was:

1. **Requirement analysis and MVP scope:** reviewed the requested acceptance-criteria-to-test-case workflow, human review, Playwright generation, sample execution reporting, and failure analysis. The first implementation stayed browser-only and deterministic so it could run without API keys or infrastructure.
2. **Input and case-generation flow:** added acceptance-criteria template interpolation, automatic next-bullet creation when Enter is pressed, and manually added UI/API scenarios.
3. **Human review and code review:** added per-test approve, reject, and edit controls. Only accepted code blocks are collected into the Approved Suite; rejected blocks remain outside it.
4. **Executable automation example:** created real Playwright code for the five default Login criteria, then added a Page Object Model, fixtures, API helper, local demo server, and environment-based test data. Manually added scenarios intentionally remain structured placeholders with TODO comments.
5. **Representative results flow:** added a deliberately balanced sample report with multiple failures, and made AI failure categories appear only after the user selects **Analyze failures with AI**.
6. **Documentation and simplification:** documented the architecture, run steps, and limitations. Changes that added unnecessary MVP complexity were avoided or reverted, including a broader TypeScript type-configuration fix that was not required for the working demo.

Actual examples of development prompts included:

```text
Let's do a small project. We'll start by analysing the requirement very clearly, then we'll start implementing them. Go through the attached document for the requirement and let's first talk about it.
```

```text
Let's make some updates to this. Use a basic template interpolation structure to add a test case to any new inputs that the acceptance criteria might be updated with. 
Also, currently, I have to copy paste the bullets, can you make it such that by pressing enter a new bullet gets added into the new line?
```

```text
I agree that we can't generate proper code for all the scenarios offline, what we can do is create code for the five acceptance criteria that we've showing by default.
I want executable playwright code for each of those and depending on which ones are accepted, the relevant code has to be printed/generated there.
```

```text
Currently we simply accept or reject and reject doesn't really do much. So, can we have a test wise accept/rejection process where if we reject, it simply greys it out or shows a "edit" button or you could pick the simplest possible outcome for this. But the idea is that when we accept a code block, you could move that to the single big test block and those rejected are not taken there. If they want to make any changes, they can edit, but when we click accept, it adds the current updated code to the right. On the right, we can simply have a run button, which on clicking shows the output report.
```

This approach kept each change visible and reviewable, while preserving the distinction between the offline prototype and a future production integration with a real AI provider.

## Design Note

### How this solution can scale

The current prototype keeps everything in the browser so that the workflow is easy to demonstrate. A production version could introduce a backend and database to persist features, acceptance criteria, generated test cases, review decisions, approved code, test runs, and execution artifacts. This would let a QA team return to a feature later, understand why a test was approved or rejected, and compare changes across versions of the same requirement.

For example, a reviewer could add comments such as “confirm the lockout period with Product before automating this case” or “replace this selector with the agreed `data-testid`.” Each case and code block could retain its review history, author, timestamp, and status. Test execution could then run in a background worker or CI pipeline, rather than in the browser, with links to the Playwright HTML report, trace, screenshots, and video for failed tests.

As usage grows, the product could support multiple applications, environments, releases, and QA teams. A real AI provider could be added behind a validated JSON contract, while CI integrations could automatically send execution results back to the relevant test cases for review.

### Where human validation is crucial

Human validation should remain a core control, not an optional final step. Acceptance criteria can be ambiguous, generated test cases can miss important business context, and generated code can use a valid-looking but incorrect interaction or assertion. A QA reviewer should confirm that each scenario reflects the intended user behavior before it becomes part of the automation suite.

The highest-value review points are:

- **Test-case review:** confirm coverage, expected result, priority, preconditions, and whether a UI or API test is the right level of coverage.
- **Code review:** check selectors, test data, waits, assertions, and Page Object usage before a generated block is accepted into the suite.
- **Failure triage:** validate an AI-suggested category against the actual trace, screenshot, API response, and environment status. For example, a locator timeout may be a script issue, but it may also hide a genuine application regression.
- **Defect creation:** require a reviewer to confirm reproducibility and evidence before filing a defect, especially when the output could affect delivery decisions.

Reviewer comments, requested changes, and a clear approve/reject status would make these decisions auditable and reduce the risk of blindly accepting generated output.

### What improvements you would make with more time

With more time, the first improvement would be connecting the Approved Suite to a backend execution service. Selecting **Run approved tests** could create a real Playwright run, stream status for each accepted case, and attach the report, trace, screenshot, and video to the result. The AI analysis could then use actual failure evidence instead of a representative sample.

Once execution results are real, the next improvement would be a richer review workspace. Reviewers could comment on individual test cases and lines of generated code, request changes, compare revisions, assign an owner, and mark a case as blocked or out of scope. This would make collaboration clearer than a simple accept/reject decision and connect reviewer decisions directly to the resulting test evidence.

Additional enhancements could include editing test steps and assertions directly in the UI, importing requirements from Jira or a similar tool, managing test-data profiles per environment, scheduling regression runs, and using role-based access so that only appropriate reviewers can approve code or file defects.
