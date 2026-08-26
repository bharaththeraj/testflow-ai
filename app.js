const seedCases = [
  { id: "UI-001", type: "UI", title: "Log in with valid credentials", expected: "User is redirected to the account dashboard.", source: "AI" },
  { id: "UI-002", type: "UI", title: "Show validation for empty credentials", expected: "Username and password validation messages are visible.", source: "AI" },
  { id: "UI-003", type: "UI", title: "Show an error for invalid credentials", expected: "Authentication error banner is displayed and user remains on login.", source: "AI" },
  { id: "UI-004", type: "UI", title: "Block a locked user", expected: "Locked-user message is displayed with no authenticated session.", source: "AI" },
  { id: "API-001", type: "API", title: "Return a token for valid login API request", expected: "POST /api/login returns 200 and an access token.", source: "AI" },
  { id: "API-002", type: "API", title: "Reject invalid login API request", expected: "POST /api/login returns 401 with a safe error body.", source: "AI" }
];
const executableTemplates = {
  "UI-001": `test('UI-001: valid credentials open the dashboard', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('qa.user', 'ValidPassword1!');
  await loginPage.expectDashboard('qa.user');
});`,
  "UI-002": `test('UI-002: username and password are mandatory', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.submit();
  await loginPage.expectRequiredFields();
});`,
  "UI-003": `test('UI-003: invalid credentials show an error', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('qa.user', 'WrongPassword!');
  await loginPage.expectError('Invalid username or password');
  await expect(page).toHaveURL('/login');
});`,
  "UI-004": `test('UI-004: locked users cannot log in', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('locked.user', 'ValidPassword1!');
  await loginPage.expectError('This account is locked');
});`,
  "API-001": `test('API-001: login API returns appropriate status codes', async ({ request }) => {
  const valid = await request.post('/api/login', { data: { username: 'qa.user', password: 'ValidPassword1!' } });
  expect(valid.status()).toBe(200);
  expect(await valid.json()).toEqual({ accessToken: expect.any(String) });

  const invalid = await request.post('/api/login', { data: { username: 'qa.user', password: 'WrongPassword!' } });
  expect(invalid.status()).toBe(401);

  const locked = await request.post('/api/login', { data: { username: 'locked.user', password: 'ValidPassword1!' } });
  expect(locked.status()).toBe(423);
});`,
};
let cases = [];
let codeBlocks = [];
const $ = (id) => document.getElementById(id);
const knownCaseByCriterion = new Map([
  ["user can log in with valid credentials", seedCases[0]],
  ["invalid credentials should show an error", seedCases[2]],
  ["username and password are mandatory", seedCases[1]],
  ["locked users cannot log in", seedCases[3]],
  ["login api returns appropriate status codes", seedCases[4]],
]);

// Converts acceptance-criteria bullets into structured UI or API test cases.
function criteriaToCases(rawCriteria) {
  const lines = rawCriteria
    .split("\n")
    .map((line) => line.replace(/^\s*(?:•|-|\d+[.)])\s*/, "").trim())
    .filter(Boolean);

  return lines.map((criterion, index) => {
    const known = knownCaseByCriterion.get(criterion.toLowerCase());
    if (known) return { ...known, state: "pending" };

    // Basic template interpolation: every new criterion becomes a reviewable test case.
    const isApi = /\b(api|endpoint|request|response|status|http|token)\b/i.test(criterion);
    const type = isApi ? "API" : "UI";
    const prefix = isApi ? "API" : "UI";
    return {
      id: `${prefix}-GEN-${String(index + 1).padStart(3, "0")}`,
      type,
      title: `Verify: ${criterion.replace(/[.!?]+$/, "")}`,
      expected: isApi
        ? `The API behavior satisfies this acceptance criterion: ${criterion}`
        : `The interface satisfies this acceptance criterion: ${criterion}`,
      source: "AI",
      state: "pending",
    };
  });
}
// Rebuilds the Human Review cards from the current in-memory test-case state.
function renderCases() {
  $("case-list").innerHTML = "";
  $("case-count").textContent = cases.length;
  $("empty-state").hidden = cases.length > 0;
  $("review-footer").hidden = cases.length === 0;
  cases.forEach((item, index) => {
    const el = $("case-template").content.firstElementChild.cloneNode(true);
    el.querySelector(".case-id").textContent = item.id;
    el.querySelector(".type").textContent = item.type;
    el.querySelector(".source").textContent = item.source === "Manual" ? "MANUAL" : "AI GENERATED";
    el.querySelector("h3").textContent = item.title;
    el.querySelector(".expected").textContent = `Expected: ${item.expected}`;
    const status = el.querySelector(".status");
    const setState = (state) => { item.state = state; renderCases(); };
    if (item.state === "approved") { el.classList.add("approved"); status.textContent = "Approved"; }
    if (item.state === "rejected") { el.classList.add("rejected"); status.textContent = "Rejected"; }
    el.querySelector(".approve").onclick = () => setState("approved");
    el.querySelector(".reject").onclick = () => setState("rejected");
    el.querySelector(".edit").onclick = () => {
      const title = prompt("Scenario title", item.title);
      if (title && title.trim()) { item.title = title.trim(); item.source = "Manual"; renderCases(); }
    };
    $("case-list").append(el);
  });
  const approved = cases.filter((item) => item.state === "approved").length;
  $("approval-summary").textContent = `${approved} approved · ${cases.length - approved} awaiting review`;
}
// Produces an executable default template or a safe placeholder for one approved case.
function codeFor(item) {
  const commentText = (value) => String(value).replace(/[\r\n]+/g, " ").replace(/\*\//g, "* /");
  const placeholderTest = (item) => `test(${JSON.stringify(`${item.id}: ${item.title}`)}, async ({ page }) => {
  await page.goto('/login');

  // User-provided scenario: ${commentText(item.title)}
  // Expected result: ${commentText(item.expected)}
  // TODO: Add the application-specific interactions and assertions after review.
  await expect(page.getByTestId('login-submit')).toBeVisible();
});`;
  return item.source === "AI" && executableTemplates[item.id] ? executableTemplates[item.id] : placeholderTest(item);
}
// Draws editable generated-code blocks and their individual Accept/Reject controls.
function renderCodeReview() {
  const host = $("generated-blocks"); host.innerHTML = "";
  codeBlocks.forEach((block) => {
    const card = document.createElement("article");
    card.className = `case ${block.status === "rejected" ? "rejected" : block.status === "accepted" ? "approved" : ""}`;
    card.innerHTML = `<div class="case-top"><div class="case-id">${block.item.id}</div><span class="type">${block.item.type}</span><span class="status">${block.status}</span></div><textarea aria-label="${block.item.id} code" spellcheck="false"></textarea><div class="case-bottom"><span></span><div><button class="reject">Reject</button><button class="approve">Accept</button></div></div>`;
    const editor = card.querySelector("textarea"); editor.value = block.code;
    editor.oninput = () => { block.code = editor.value; if (block.status === "accepted") renderApproved(); };
    card.querySelector(".approve").onclick = () => { block.code = editor.value; block.status = "accepted"; renderCodeReview(); renderApproved(); };
    card.querySelector(".reject").onclick = () => {
      block.status = "rejected";
      $("execution-panel").hidden = true;
      $("analysis-card").hidden = true;
      renderCodeReview(); renderApproved();
    };
    host.append(card);
  });
}
// Assembles only accepted code blocks into the execution-ready Playwright suite.
function renderApproved() {
  const accepted = codeBlocks.filter((block) => block.status === "accepted");
  $("approved-count").textContent = `${accepted.length} accepted`;
  $("approved-suite").value = `import { test, expect } from '@playwright/test';\nimport { LoginPage } from './pages/login.page';\n\n// Human-approved suite\n\n${accepted.map((block) => block.code).join("\n\n")}`;
  $("run-approved").disabled = accepted.length === 0;
}
$("generate").onclick = () => {
  cases = criteriaToCases($("criteria").value);
  renderCases();
  $("cases-section").scrollIntoView({ behavior: "smooth", block: "start" });
};
$("reset").onclick = () => { cases = []; $("automation-section").hidden = true; $("analysis-card").hidden = true; renderCases(); };
$("add-manual").onclick = () => {
  const title = $("manual-title").value.trim(), expected = $("manual-expected").value.trim(), type = $("manual-type").value;
  if (!title || !expected) { alert("Add both a scenario title and expected result."); return; }
  const prefix = type === "UI" ? "UI" : "API";
  const number = cases.filter((item) => item.type === type).length + 1;
  cases.push({ id: `${prefix}-${String(number).padStart(3, "0")}`, type, title, expected, source: "Manual", state: "pending" });
  $("manual-title").value = ""; $("manual-expected").value = ""; renderCases();
};
$("create-scripts").onclick = () => {
  const approved = cases.filter((item) => item.state === "approved");
  if (!approved.length) { alert("Approve at least one test case before generating scripts."); return; }
  codeBlocks = approved.map((item) => ({ item, code: codeFor(item), status: "pending" }));
  renderCodeReview(); renderApproved();
  $("execution-panel").hidden = true;
  $("analysis-card").hidden = true;
  $("automation-section").hidden = false;
  $("automation-section").scrollIntoView({ behavior: "smooth", block: "start" });
};
$("run-approved").onclick = () => {
  $("execution-panel").hidden = false;
  $("execution-panel").scrollIntoView({ behavior: "smooth", block: "start" });
};
$("analyze").onclick = () => { $("analysis-card").hidden = false; $("analysis-card").scrollIntoView({ behavior: "smooth", block: "center" }); };

$("criteria").addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.shiftKey) return;
  event.preventDefault();
  const field = event.currentTarget;
  const start = field.selectionStart;
  const end = field.selectionEnd;
  const before = field.value.slice(0, start);
  const after = field.value.slice(end);
  const needsBullet = !before.endsWith("\n• ");
  const insertion = needsBullet ? "\n• " : "\n";
  field.value = before + insertion + after;
  field.selectionStart = field.selectionEnd = start + insertion.length;
});
renderCases();
