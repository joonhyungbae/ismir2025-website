// Check that the top-level menu fits on one line on every day it changes.
//
// Serves dist/ locally, opens the home page at 1,366 and 1,440 px for each day
// on which the menu changes (src/data/menu.js), and counts the rows
// the menu buttons occupy. Prints one line per day and width and exits with
// code 1 if any menu wraps, so a request for a new top-level entry shows what
// it would push onto a second line before it is published.
//
// Usage: npm run build && npm run check:menu
// Needs the playwright package and Google Chrome (or set CHROME_CHANNEL="").

import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const WIDTHS = [1366, 1440];

// Load src/data/menu.js as an ES module (the package itself is CommonJS).
async function loadMenu() {
  const tmp = path.join(os.tmpdir(), `menu-${process.pid}.mjs`);
  fs.copyFileSync(path.join(ROOT, "src", "data", "menu.js"), tmp);
  const mod = await import(pathToFileURL(tmp).href);
  fs.unlinkSync(tmp);
  return mod;
}

function changeDays({ MENU, MILESTONES }) {
  const resolve = (v) => (v ? MILESTONES[v] || v : null);
  const covers = (w, day) =>
    (!w.start || resolve(w.start) <= day) && (!w.end || day <= resolve(w.end));
  const days = new Set();
  for (const group of MENU) {
    for (const w of group.windows || []) {
      if (w.start) days.add(resolve(w.start));
      if (w.end) {
        // The day after a window ends, unless another window of the group covers it.
        const next = new Date(`${resolve(w.end)}T00:00:00Z`);
        next.setUTCDate(next.getUTCDate() + 1);
        const day = next.toISOString().slice(0, 10);
        if (!group.windows.some((other) => other !== w && covers(other, day))) days.add(day);
      }
    }
  }
  return [...days].sort();
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".json": "application/json" };

function serve() {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    let file = path.join(DIST, url);
    if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      file = path.join(DIST, "index.html");
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server)));
}

// Same rule as the measurements in the article: cluster the visible menu
// buttons by vertical centre; a new row starts when the centre moves by more
// than half a button height.
function countRows() {
  const cont = document.querySelector(".menu-container");
  if (!cont) return null;
  const btns = [...cont.querySelectorAll(".v-btn")].filter((b) => {
    const r = b.getBoundingClientRect();
    const s = getComputedStyle(b);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
  });
  const geo = btns.map((b) => { const r = b.getBoundingClientRect(); return { c: r.top + r.height / 2, h: r.height }; });
  const cs = geo.map((g) => g.c).sort((a, b) => a - b);
  let rows = cs.length ? 1 : 0;
  for (let i = 1; i < cs.length; i++) if (cs[i] - cs[i - 1] > Math.max(12, geo[0].h / 2)) rows++;
  const names = btns.map((b) => b.innerText.replace(/\s+/g, " ").trim());
  return { rows, names };
}

const menu = await loadMenu();
const days = changeDays(menu);
const server = await serve();
const port = server.address().port;
const channel = process.env.CHROME_CHANNEL ?? "chrome";
const browser = await chromium.launch(channel ? { channel } : {});
let wrapped = 0;
for (const day of days) {
  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(`http://127.0.0.1:${port}/?menuDate=${day}`, { waitUntil: "networkidle" });
    await page.waitForSelector(".menu-container .v-btn");
    const { rows, names } = await page.evaluate(countRows);
    if (rows > 1) wrapped++;
    console.log(`${day}  ${width}px  ${rows === 1 ? "one line " : `${rows} lines`}  ${names.join(" | ")}`);
    await page.close();
  }
}
await browser.close();
server.close();
if (wrapped) {
  console.log(`\nThe menu wraps in ${wrapped} case(s). Move an entry down or under About.`);
  process.exit(1);
}
