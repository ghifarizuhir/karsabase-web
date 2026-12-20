#!/usr/bin/env node
/**
 * Renders the scripted "How it works" motion clip from the real AppWindow
 * component (capture.html -> CaptureStage.svelte) frame by frame with
 * headless Chrome, then encodes the frames with ffmpeg.
 *
 * Requirements:
 *   - Google Chrome / Chromium (or set CHROME_PATH)
 *   - ffmpeg with libx264 + libaom-av1 (or set FFMPEG_PATH)
 *
 * Usage:
 *   FFMPEG_PATH=/path/to/ffmpeg node scripts/render-how-it-works.mjs
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "videos");
const framesDir = path.join(os.tmpdir(), "karsabase-how-it-works-frames");
const ffmpeg = process.env.FFMPEG_PATH || "ffmpeg";
let meta = { duration: 21, fps: 30, width: 1280, height: 720 };

const chromeCandidates = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);
const chromePath = chromeCandidates.find((candidate) => fs.existsSync(candidate));
if (!chromePath) {
  throw new Error("Chrome/Chromium not found. Set CHROME_PATH to your browser executable.");
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

fs.rmSync(framesDir, { recursive: true, force: true });
fs.mkdirSync(framesDir, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });

const server = await createServer({
  root,
  logLevel: "error",
  server: { host: "127.0.0.1", port: 4399, strictPort: false },
});
await server.listen();
const address = server.httpServer.address();
const pageUrl = `http://127.0.0.1:${address.port}/capture.html`;

const debugPort = 9500 + Math.floor(Math.random() * 300);
const profileDir = path.join(os.tmpdir(), `karsabase-capture-profile-${Date.now()}`);
const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--remote-debugging-port=" + debugPort,
    "--user-data-dir=" + profileDir,
    "about:blank",
  ],
  { stdio: "ignore" }
);

let ws;
try {
  let page;
  for (let i = 0; i < 80; i++) {
    try {
      const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      const targets = await response.json();
      page = targets.find((target) => target.type === "page");
      if (page) break;
    } catch {}
    await sleep(200);
  }
  if (!page) throw new Error("Chrome DevTools target not found");

  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let nextId = 0;
  const pending = new Map();
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(JSON.stringify(message.error)));
    else resolve(message.result);
  };

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    }
    return result.result.value;
  };

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url: pageUrl });

  for (let i = 0; i < 120; i++) {
    const ready = await evaluate("Boolean(window.__captureReady)");
    if (ready) break;
    await sleep(150);
  }
  const ready = await evaluate("Boolean(window.__captureReady)");
  if (!ready) throw new Error("Capture stage did not become ready");

  meta = await evaluate("window.__capture.meta");
  const totalFrames = Math.round(meta.duration * meta.fps);
  console.log(`Capturing ${totalFrames} frames (${meta.duration}s @ ${meta.fps}fps, ${meta.width}x${meta.height})...`);

  for (let frame = 0; frame < totalFrames; frame++) {
    const t = frame / meta.fps;
    await evaluate(
      `window.__capture.seek(${t}).then(() => new Promise((resolve) => requestAnimationFrame(() => resolve(true))))`
    );
    const shot = await send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 95,
      captureBeyondViewport: false,
    });
    const file = path.join(framesDir, `frame-${String(frame).padStart(5, "0")}.jpg`);
    fs.writeFileSync(file, Buffer.from(shot.data, "base64"));
    if (frame % 60 === 0 || frame === totalFrames - 1) {
      console.log(`  frame ${frame + 1}/${totalFrames} (t=${t.toFixed(2)}s)`);
    }
  }

  await send("Browser.close").catch(() => {});
} finally {
  try {
    ws?.close();
  } catch {}
  chrome.kill();
  await sleep(300);
  await server.close();
  fs.rmSync(profileDir, { recursive: true, force: true });
}

function encode(label, args, file) {
  console.log(`Encoding ${label}...`);
  const result = spawnSync(ffmpeg, args, { stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" });
  if (result.status !== 0) {
    console.error(result.stderr?.slice(-2000));
    throw new Error(`ffmpeg failed for ${label} (exit ${result.status})`);
  }
  const size = fs.statSync(file).size;
  console.log(`  ${path.relative(root, file)}: ${(size / 1024).toFixed(0)} KB`);
}

const inputArgs = ["-framerate", String(meta.fps), "-i", path.join(framesDir, "frame-%05d.jpg")];

encode(
  "H.264 MP4",
  [
    "-y",
    ...inputArgs,
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "23",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-an",
    path.join(outDir, "how-it-works-h264.mp4"),
  ],
  path.join(outDir, "how-it-works-h264.mp4")
);

try {
  encode(
    "AV1 MP4",
    [
      "-y",
      ...inputArgs,
      "-c:v",
      "libaom-av1",
      "-cpu-used",
      "7",
      "-row-mt",
      "1",
      "-crf",
      "33",
      "-b:v",
      "0",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "-an",
      path.join(outDir, "how-it-works-av1.mp4"),
    ],
    path.join(outDir, "how-it-works-av1.mp4")
  );
} catch (error) {
  console.warn("Skipping AV1 encode:", error.message);
}

// Poster: a clean frame before the cursor enters (t = 0.2s => frame 6).
fs.copyFileSync(
  path.join(framesDir, "frame-00006.jpg"),
  path.join(outDir, "how-it-works-poster.jpg")
);
console.log(`  ${path.relative(root, path.join(outDir, "how-it-works-poster.jpg"))}: ${(
  fs.statSync(path.join(outDir, "how-it-works-poster.jpg")).size / 1024
).toFixed(0)} KB`);

if (!process.env.KEEP_FRAMES) {
  fs.rmSync(framesDir, { recursive: true, force: true });
}
console.log("Done.");
