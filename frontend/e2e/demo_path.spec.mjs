import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const BACKEND_DIR = path.join(REPO_ROOT, "backend");
const API_PORT = 8028;
const CDP_PORT = 9228;
const BASE_URL = `http://127.0.0.1:${API_PORT}`;
const CDP_URL = `http://127.0.0.1:${CDP_PORT}`;

const FICTIONAL_ORDER = [
  "FICTIONAL SAMPLE COURT ORDER",
  "Case No. BA-901-2026",
  "In the Court of Judicial Magistrate, Sample City",
  "Accused: E2E Fictional Alias",
  "FIR No. 404/2024",
  "Offence under Section 379 IPC.",
  "Arrested on 10/01/2025 and in custody since.",
  "First-time offender with no other case pending.",
].join("\n");

function assert(condition, message) {
  if (!condition) {
    throw new Error(`E2E ASSERTION FAILED: ${message}`);
  }
}

function findEdgeExecutable() {
  const candidates = [
    process.env.E2E_BROWSER_PATH,
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error("No Chromium/Edge executable found. Set E2E_BROWSER_PATH.");
}

function findUvicornExecutable() {
  const winVenv = path.join(BACKEND_DIR, ".venv", "Scripts", "uvicorn.exe");
  if (fs.existsSync(winVenv)) return winVenv;
  const nixVenv = path.join(BACKEND_DIR, ".venv", "bin", "uvicorn");
  if (fs.existsSync(nixVenv)) return nixVenv;
  return "uvicorn";
}

async function waitForJson(url, retries = 40) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {
      // retry until ready
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.consoleErrors = [];
    this.pageErrors = [];
  }

  async open() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method === "Runtime.exceptionThrown") {
        this.pageErrors.push(msg.params?.exceptionDetails?.text ?? "Unknown exception");
      } else if (msg.method === "Runtime.consoleAPICalled" && msg.params?.type === "error") {
        const text = (msg.params.args ?? []).map((a) => a.value ?? a.description ?? "").join(" ");
        this.consoleErrors.push(text);
      }
    });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const result = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      const desc = result.exceptionDetails.exception?.description ?? result.exceptionDetails.text;
      throw new Error(`Evaluate failed: ${desc}`);
    }
    return result.result?.value;
  }

  async waitFor(expression, label, timeoutMs = 8000) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const value = await this.evaluate(expression);
      if (value) return value;
      await new Promise((r) => setTimeout(r, 150));
    }
    throw new Error(`Timed out waiting for: ${label}`);
  }

  close() {
    this.ws.close();
  }
}

async function runDemoPath(client) {
  await client.send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await client.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });

  // 1. Review Queue (/)
  await client.send("Page.navigate", { url: `${BASE_URL}/` });
  await client.waitFor(
    `Boolean(document.body) && document.body.innerText.includes("DEMO-0001") && document.body.innerText.includes("DEMO MODE")`,
    "Review Queue seeded cases and demo mode chip",
  );
  const a11yQueue = await client.evaluate(`({
    lang: document.documentElement.lang,
    h1Count: document.querySelectorAll("h1").length,
    hasHeader: Boolean(document.querySelector("header")),
    hasNav: Boolean(document.querySelector("nav")),
    hasMain: Boolean(document.querySelector("main#main-content")),
    hasFooter: Boolean(document.querySelector("footer")),
    hasSkipLink: Boolean(document.querySelector('a[href="#main-content"]')),
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    bannerVisible: document.body.innerText.includes("Decision-support tool. Fictional sample data. A human decides.")
  })`);
  assert(a11yQueue.lang === "en", "Expected <html lang='en'>");
  assert(a11yQueue.h1Count === 1, "Expected single <h1> on /");
  assert(a11yQueue.hasHeader && a11yQueue.hasNav && a11yQueue.hasMain && a11yQueue.hasFooter, "Missing semantic landmarks on /");
  assert(a11yQueue.hasSkipLink, "Missing skip-to-content link");
  assert(a11yQueue.reducedMotion === true, "prefers-reduced-motion not emulated");
  assert(a11yQueue.bannerVisible, "Decision-support banner missing");

  // Filter by Needs review
  await client.evaluate(`(() => {
    const btns = Array.from(document.querySelectorAll('div[role="group"] button'));
    const target = btns.find((b) => b.textContent.trim() === "Needs review");
    target?.click();
  })()`);
  await client.waitFor(
    `document.querySelectorAll("tbody tr").length > 0 && Array.from(document.querySelectorAll("tbody tr")).every((r) => r.innerText.includes("NEEDS REVIEW"))`,
    "Needs review filter applied",
  );
  await client.evaluate(`(() => {
    const btns = Array.from(document.querySelectorAll('div[role="group"] button'));
    const target = btns.find((b) => b.textContent.trim() === "All");
    target?.click();
  })()`);
  await client.waitFor(`document.querySelectorAll("tbody tr").length === 12`, "All 12 seeded cases restored");
  console.log("STEP 1 PASS: Review Queue (12 seeded demo cases, landmarks, skip link, filter, reduced motion)");

  // 2. Keyboard navigation: focus row + Enter
  await client.evaluate(`(() => {
    const row = document.querySelector("tbody tr");
    row?.focus();
    row?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  })()`);
  await client.waitFor(`window.location.pathname.startsWith("/cases/")`, "Keyboard Enter opened case detail");
  console.log("STEP 2 PASS: Keyboard Enter navigation from queue row to /cases/:caseId");

  // 3. New Analysis (/analyze) -> paste -> Analyze -> Recalculate -> Save
  await client.send("Page.navigate", { url: `${BASE_URL}/analyze` });
  await client.waitFor(`Boolean(document.querySelector("textarea"))`, "/analyze textarea visible");
  await client.evaluate(`(() => {
    const ta = document.querySelector("textarea");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    setter.call(ta, ${JSON.stringify(FICTIONAL_ORDER)});
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    const btn = Array.from(document.querySelectorAll("button")).find((b) => /analyze order|analyze text|analyze/i.test(b.textContent));
    btn?.click();
  })()`);
  await client.waitFor(
    `/calculation working/i.test(document.body.innerText) && Boolean(document.querySelector('svg[role="img"]'))`,
    "Analyze returned fields, evidence viewer, and DetentionTimeline",
  );
  await client.evaluate(`(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) => /Recalculate/i.test(b.textContent));
    btn?.click();
  })()`);
  await client.waitFor(`document.body.innerText.includes("OVERDUE")`, "Recalculate kept OVERDUE status");
  await client.evaluate(`(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) => /Save to Review Queue/i.test(b.textContent));
    btn?.click();
  })()`);
  await client.waitFor(`window.location.pathname.startsWith("/cases/")`, "Redirected to saved /cases/:caseId");
  console.log("STEP 3 PASS: /analyze paste -> Analyze -> Recalculate -> Save -> redirect");

  // 4. Case Detail -> edit delay_by_accused_days -> PATCH -> verify audit log
  await client.waitFor(
    `/audit log/i.test(document.body.innerText) && /calculated/i.test(document.body.innerText)`,
    "Case Detail loaded with audit log",
  );
  await client.evaluate(`(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) => /Edit Case Inputs/i.test(b.textContent));
    btn?.click();
  })()`);
  await client.waitFor(`Boolean(document.querySelector("#edit-delay-days"))`, "Inline edit form opened");
  await client.evaluate(`(() => {
    const input = document.querySelector("#edit-delay-days");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(input, "15");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    const btn = Array.from(document.querySelectorAll("button")).find((b) => /Save & recalculate/i.test(b.textContent));
    btn?.click();
  })()`);
  await client.waitFor(
    `document.body.innerText.includes("15 days") && /edited/i.test(document.body.innerText)`,
    "PATCH updated delay days and appended EDITED audit event",
  );
  console.log("STEP 4 PASS: Case Detail PATCH updated delay days and immutable audit log");

  // 5. PDF button check (P6-c not merged yet -> honest API error banner without crashing)
  await client.evaluate(`(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) => /Download Draft Section 479\\(3\\) PDF/i.test(b.textContent));
    btn?.click();
  })()`);
  await client.waitFor(
    `Boolean(document.querySelector('[role="alert"]')) || document.body.innerText.includes("NOT_FOUND")`,
    "PDF button surfaced honest error alert when P6-c is absent",
  );
  console.log("STEP 5 PASS: PDF button handled missing P6-c route honestly without crashing");

  // 6. Method & Evidence (/method)
  await client.send("Page.navigate", { url: `${BASE_URL}/method` });
  await client.waitFor(
    `document.body.innerText.includes("Law as implemented") && document.body.innerText.includes("Offence-section law table") && document.body.innerText.includes("No evaluation run recorded yet")`,
    "Method & Evidence rendered law rules, live sections table, and empty evaluation state",
  );
  const h1Method = await client.evaluate(`document.querySelectorAll("h1").length`);
  assert(h1Method === 1, "Expected single <h1> on /method");
  console.log("STEP 6 PASS: /method rendered law summary, live sections, and honest evaluation state");

  // Filter out the expected 404 console error from clicking the unmerged P6-c PDF route.
  const unexpectedConsoleErrors = client.consoleErrors.filter(
    (msg) => !msg.includes("application.pdf") && !msg.includes("404"),
  );
  assert(client.pageErrors.length === 0, `Uncaught page errors: ${client.pageErrors.join("; ")}`);
  assert(
    unexpectedConsoleErrors.length === 0,
    `Unexpected console errors: ${unexpectedConsoleErrors.join("; ")}`,
  );
  console.log("STEP 7 PASS: Zero uncaught page errors and zero unexpected console errors");
}

async function main() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "mukti-e2e-"));
  const dbPath = path.join(tmpDir, "e2e.db").replaceAll("\\", "/");
  const profileDir = path.join(tmpDir, "browser-profile");
  fs.mkdirSync(profileDir, { recursive: true });

  const uvicornBin = findUvicornExecutable();
  const browserBin = findEdgeExecutable();

  const backend = spawn(
    uvicornBin,
    ["app.main:app", "--host", "127.0.0.1", "--port", String(API_PORT)],
    {
      cwd: BACKEND_DIR,
      env: {
        ...process.env,
        DATABASE_URL: `sqlite:///${dbPath}`,
        DEMO_MODE: "true",
        AI_EXTRACTION_ENABLED: "false",
        OCR_BACKEND: "off",
        ACCESS_PASSCODE: "",
      },
      stdio: "ignore",
    },
  );

  const browser = spawn(
    browserBin,
    [
      "--headless=new",
      "--disable-gpu",
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${profileDir}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  try {
    await waitForJson(`${BASE_URL}/api/health`);
    const targets = await waitForJson(`${CDP_URL}/json/list`);
    const pageTarget = targets.find((t) => t.type === "page") ?? targets[0];
    assert(Boolean(pageTarget?.webSocketDebuggerUrl), "No CDP page target available");

    const client = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await client.open();
    await client.send("Page.enable");
    await client.send("Runtime.enable");
    await runDemoPath(client);
    client.close();
  } finally {
    browser.kill("SIGKILL");
    backend.kill("SIGKILL");
    await new Promise((r) => setTimeout(r, 400));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  console.log("E2E_DEMO_PATH_RESULT=PASS");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
