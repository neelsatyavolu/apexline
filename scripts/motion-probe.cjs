// Runs the built app offscreen and checks how it moves: no jumps, no slow frames, nothing left
// running at rest, exits that clean up, and Reduce motion.
//
//   npm run probe:motion              every part, one after another
//   electron scripts/motion-probe.cjs shell|live|reduced
// Run shell and live on their own: other work on the machine shows up as slow frames.

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { app, BrowserWindow } = require("electron");

const root = path.resolve(__dirname, "..");
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "apexline-motion-"));
const preloadPath = path.join(outDir, "preload.js");
const REST_MS = 900;
const MAX_FRAME_MS = 25;
const problems = [];
app.setPath("userData", path.join(outDir, "profile"));
app.on("window-all-closed", (event) => event.preventDefault());

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function check(ok, label, detail = "") {
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${detail === "" ? "" : `  (${detail})`}`);
  if (!ok) problems.push(label);
}

function preload(reduceMotion) {
  return `
    const codes = ["ANT","HAM","VER","LEC","NOR","PIA","RUS","HAD","ALO","STR","SAI","ALB","GAS","COL","LAW","LIN","HUL","BOR","OCO","BEA","PER","BOT"];
    window.__rows = codes.map((code, i) => ({ pos: i + 1, code, gap: i ? "+" + i + ".100" : "LEADER", interval: i ? "+0.900" : "LEADER", last: "1:16.200", best: "1:15.100", comp: "medium", age: 9, sectors: {}, telemetry: { speed: 280, gear: 7, throttle: 80, brake: 0 } }));
    window.__swap = (a, b) => { window.__rows = window.__rows.map((row, i, all) => ({ ...(i === a ? all[b] : i === b ? all[a] : row), pos: i + 1 })); };
    localStorage.clear();
    localStorage.setItem("pw-profile", JSON.stringify({ name: "Motion", favoriteDrivers: ["ANT"], favoriteTeams: [] }));
    localStorage.setItem("pw-settings", JSON.stringify({ reduceMotion: ${reduceMotion} }));
    localStorage.setItem("pw-stream-sources", JSON.stringify({ WORLD: "https://motion-probe.invalid/world.m3u8" }));
    window.pitwall = {
      profile: { get: async () => ({ name: "Motion", favoriteDrivers: ["ANT"], favoriteTeams: [] }), set: async () => true },
      windowState: { get: async () => ({ isFullScreen: false }), onChange: () => () => {} },
      f1tv: { probeStatus: async () => ({ authenticated: true }), status: async () => ({ authenticated: true }) },
      data: { liveTiming: async () => ({ ok: true, timing: window.__rows, sessionKind: "Race" }) },
      updates: { check: async () => ({ status: "available", update: { url: "https://motion-probe.invalid/x.zip", version: "9.9.9" } }) },
    };
    window.__long = []; new PerformanceObserver((list) => list.getEntries().forEach((e) => window.__long.push(Math.round(e.startTime) + "+" + Math.round(e.duration)))).observe({ type: "longtask" });
    window.__shifts = [];
    new PerformanceObserver((list) => list.getEntries().forEach((e) => window.__shifts.push(e.value))).observe({ type: "layout-shift", buffered: true });
    window.__running = () => document.getAnimations().filter((a) => a.playState === "running").map((a) => a.animationName || a.transitionProperty || a.id || "script");
    window.__frames = (ms) => new Promise((resolve) => {
      const times = []; let last = performance.now(); const end = last + ms;
      const tick = (now) => { times.push(now - last); last = now; now < end ? requestAnimationFrame(tick) : resolve(Math.round(Math.max(...times.slice(1)))); };
      requestAnimationFrame(tick);
    });
    window.__click = (selector, text) => { const el = [...document.querySelectorAll(selector)].find((item) => !item.closest("[data-leaving]") && (!text || item.textContent.trim().startsWith(text) || item.title === text)); el?.click(); return Boolean(el); };
    window.__glideGap = (box) => {
      const bar = document.querySelector(box + " > .ax-glide"); if (!bar) return null;
      const target = bar.parentElement.querySelector("[aria-pressed='true'], [data-active='true'], [data-on='true']"); if (!target) return null;
      const [top, right, , left] = getComputedStyle(bar).clipPath.match(/inset\\((.*?) round/)[1].match(/calc\\([^)]*\\)|[\\d.-]+px|[\\d.-]+%/g);
      return Math.max(Math.abs(parseFloat(top) - target.offsetTop), Math.abs(parseFloat(left) - target.offsetLeft));
    };`;
}

async function open(reduceMotion, hash) {
  fs.writeFileSync(preloadPath, preload(reduceMotion));
  const win = new BrowserWindow({ width: 1440, height: 900, show: false, webPreferences: { offscreen: true, preload: preloadPath, contextIsolation: false, nodeIntegration: false, sandbox: false, webSecurity: false, backgroundThrottling: false } });
  win.webContents.setFrameRate(60);
  const errors = [];
  win.webContents.on("console-message", (event) => { if (event.level === "error" && !/ERR_|Failed to load|CORS/.test(event.message)) errors.push(event.message.slice(0, 200)); });
  await win.loadFile(path.join(root, "dist/pitwall/index.html"), { hash });
  const js = (code) => win.webContents.executeJavaScript(code, true);
  const ready = hash === "live" ? "document.querySelectorAll('.timing-tower__row').length > 10" : "document.querySelector('.pw-update-pop') && window.PW.Settings";
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline && !(await js(`Boolean(${ready})`))) await wait(100);
  await wait(REST_MS);
  const shot = async (name) => fs.writeFileSync(path.join(outDir, `${name}.png`), (await win.webContents.capturePage()).toPNG());
  return { win, js, shot, errors };
}

async function checkShell() {
  const { win, js, shot, errors } = await open(false, "dashboard");
  await shot("dashboard");
  check((await js("__running()")).every((name) => name === "ax-breathe"), "dashboard at rest only shows loading");
  check(await js("Boolean(document.querySelector('.pw-update-pop'))"), "update toast shows");
  if (process.env.MOTION_DEBUG) console.log("long tasks", await js("performance.now().toFixed() + ' ' + __long.join()"));
  await js("__click('.pw-update-pop button', 'Later')");
  check(await js("document.querySelector('.pw-update-pop')?.dataset.leaving === 'true'"), "update toast leaves as a copy");
  await wait(500);
  check(await js("!document.querySelector('.pw-update-pop')"), "update toast copy is gone");

  for (const screen of ["Weekend", "Track map", "Leaderboards", "Schedule", "Drivers", "Teams", "News", "Analytics", "Copilot", "Settings", "Dashboard"]) {
    await js("__shifts.length = 0");
    const result = await js(`(async () => { const frames = __frames(600); __click(".pw-navitem", ${JSON.stringify(screen)}); const flashed = Boolean(document.querySelector(".pw-screen-loading")); return { worst: await frames, flashed }; })()`);
    await shot(`screen-${screen.replace(" ", "-")}`);
    await wait(REST_MS);
    const { running, shift, gap } = await js("({ running: __running(), shift: Math.max(0, ...__shifts), gap: __glideGap('.pw-side__nav') })");
    const loops = running.filter((name) => name !== "ax-breathe");
    check(result.worst <= MAX_FRAME_MS, `${screen}: frames`, `worst ${result.worst} ms`);
    check(!result.flashed, `${screen}: no loading flash`);
    check(loops.length === 0, `${screen}: still at rest`, loops.join());
    check(shift <= 0.02, `${screen}: no layout jump`, shift.toFixed(3));
    check(gap !== null && gap < 1, `${screen}: highlight is on its item`, gap);
  }

  await js("__click('.pw-top__icon', 'Notifications')");
  await wait(60);
  await js("__click('.pw-top__icon', 'Notifications')");
  check(await js("document.querySelectorAll('.pw-top-pop').length === 1 && Boolean(document.querySelector('.pw-top-pop[data-leaving]'))"), "a menu closed early leaves from where it is");
  for (let i = 0; i < 5; i += 1) await js("__click('.pw-top__icon', 'Notifications')");
  await wait(600);
  check(await js("document.querySelectorAll('.pw-top-pop').length === 1 && !document.querySelector('[data-leaving]')"), "five quick presses end with one open menu");
  await shot("menu");
  await js("__click('.pw-navitem', 'Analytics')");
  await wait(500);
  const seg = await js("(async () => { const seg = document.querySelector('.ax-seg'); if (!seg) return null; [...seg.querySelectorAll('button')].at(-1).click(); await new Promise((r) => setTimeout(r, 60)); const mid = __running().includes('clip-path'); await new Promise((r) => setTimeout(r, 600)); return { mid, gap: __glideGap('.ax-seg') }; })()");
  check(seg?.mid && seg.gap < 1, "tab highlight glides and lands", JSON.stringify(seg));
  check(errors.length === 0, "shell logs no errors", errors[0] || "");
  win.destroy();
}

async function checkLive() {
  const { win, js, shot, errors } = await open(false, "live");
  await shot("live");
  const rows = "[...document.querySelectorAll('.timing-tower__row')]";
  const count = await js(`${rows}.length`);
  check(count > 10, "live timing rows render", count);
  // Positions before and just after a swap: a slide starts where the row was.
  const swap = (a, b, before = "") => js(`(async () => {
    ${before}
    const tops = () => new Map(${rows}.map((el) => [el, el.getBoundingClientRect().top]));
    let last = tops(); let worst = 0; let slid = 0; __swap(${a}, ${b}); const end = performance.now() + 1400; let again = ${b > 4};
    while (performance.now() < end) {
      await new Promise(requestAnimationFrame);
      const now = tops();
      now.forEach((top, el) => { const step = Math.abs(top - (last.get(el) ?? top)); worst = Math.max(worst, step); if (step > 0.5) slid += 1; });
      last = now;
      if (again && slid > 6) { again = false; __swap(${a}, ${b}); }
    }
    return { worst: Math.round(worst), slid, height: ${rows}[0].offsetHeight };
  })()`);
  const plain = await swap(1, 2);
  check(plain.slid > 0 && plain.worst < plain.height, "rows slide when they swap", JSON.stringify(plain));
  const interrupted = await swap(1, 6);
  check(interrupted.slid > 0 && interrupted.worst < interrupted.height * 3, "a swap undone halfway doesn't jump", JSON.stringify(interrupted));
  for (const [button, layer] of [["Sync", ".sync-menu"], ["Watch party", ".party-tray"], ["Sessions", ".session-library:not(.session-library--inline)"]]) {
    await js(`__click('.live__barright button', ${JSON.stringify(button)})`);
    const worst = await js("__frames(500)");
    if (process.env.MOTION_DEBUG) console.log("long tasks", await js("performance.now().toFixed() + ' ' + __long.slice(-5).join()"));
    check(await js(`Boolean(document.querySelector(${JSON.stringify(layer)}))`), `${button} opens`);
    check(worst <= MAX_FRAME_MS, `${button}: frames`, `worst ${worst} ms`);
    await shot(`live-${button.replace(" ", "-")}`);
    await js(button === "Sync" ? "__click('.live__barright button', 'Sync')" : `document.querySelector(${JSON.stringify(`${layer} [aria-label^='Close']`)}).click()`);
    check(await js(`document.querySelector(${JSON.stringify(layer)})?.dataset.leaving === "true"`), `${button} leaves as a copy`);
    await wait(500);
    check(await js(`!document.querySelector(${JSON.stringify(layer)})`), `${button} is gone`);
  }
  await wait(REST_MS);
  const running = await js("__running()");
  check(running.every((name) => name === "ax-breathe"), "live at rest only shows loading", running.join());
  check(errors.length === 0, "live logs no errors", errors[0] || "");
  win.destroy();
}

async function checkReduced() {
  const { win, js } = await open(true, "live");
  const moved = await js("(async () => { __swap(1, 2); const end = performance.now() + 900; const seen = new Set(); while (performance.now() < end) { await new Promise(requestAnimationFrame); __running().forEach((n) => seen.add(n)); } return [...seen]; })()");
  check(!moved.includes("slide"), "Reduce motion: rows don't slide", moved.join());
  await js("__click('.live__barright button', 'Exit')");
  await wait(600);
  await js("__click('.pw-navitem', 'Teams')");
  const slid = await js("__running()");
  check(slid.length === 0, "Reduce motion: screens don't slide", slid.join());
  await js("__click('.pw-top__icon', 'Notifications')");
  await wait(50);
  await js("__click('.pw-top__icon', 'Notifications')");
  check(await js("!document.querySelector('[data-leaving]')"), "Reduce motion: menus close at once");
  win.destroy();
}

app.whenReady().then(async () => {
  const parts = { shell: checkShell, live: checkLive, reduced: checkReduced };
  const wanted = process.argv.slice(2).filter((arg) => parts[arg]);
  for (const part of wanted.length ? wanted : Object.keys(parts)) await parts[part]();
  console.log(`\nScreenshots: ${outDir}\n${problems.length ? `${problems.length} problems` : "Motion probe passed"}`);
  app.exit(problems.length ? 1 : 0);
}).catch((error) => { console.error(error); app.exit(1); });
