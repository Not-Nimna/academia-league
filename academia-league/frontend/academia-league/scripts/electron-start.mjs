import { spawn } from "node:child_process";
import process from "node:process";

const children = [];
let shuttingDown = false;

function stopChildren(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of children) {
    if (!child.killed) {
      child.kill("SIGTERM");
    }
  }

  setTimeout(() => {
    process.exit(exitCode);
  }, 150);
}

function spawnChild(command, args, extraEnv = {}) {
  const childEnv = {
    ...process.env,
    ...extraEnv,
  };
  delete childEnv.ELECTRON_RUN_AS_NODE;

  const child = spawn(command, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    env: childEnv,
  });

  children.push(child);
  child.on("exit", (code) => {
    if (!shuttingDown && code && code !== 0) {
      stopChildren(code);
    }
  });

  return child;
}

async function waitForServer(url, timeoutMs = 60_000) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return;
      }
    } catch {}

    await new Promise((resolve) => setTimeout(resolve, 750));
  }

  throw new Error(`Timed out waiting for ${url}`);
}

process.on("SIGINT", () => stopChildren(0));
process.on("SIGTERM", () => stopChildren(0));

const rendererUrl = process.env.ELECTRON_RENDERER_URL || "http://127.0.0.1:3002";
const rendererPort = new URL(rendererUrl).port || "3002";
const backendProxyUrl = process.env.BACKEND_PROXY_URL || "http://127.0.0.1:5001";
const nextCli = "./node_modules/next/dist/bin/next";
const electronCli = "./node_modules/electron/cli.js";
const electronMain = "./electron/main.cjs";

spawnChild("node", [nextCli, "start", "--hostname", "127.0.0.1", "--port", rendererPort], {
  BACKEND_PROXY_URL: backendProxyUrl,
  NODE_ENV: "production",
});

try {
  await waitForServer(rendererUrl);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  stopChildren(1);
}

const electron = spawnChild("node", [electronCli, electronMain], {
  NODE_ENV: "production",
  ELECTRON_RENDERER_URL: rendererUrl,
});

electron.on("exit", (code) => {
  stopChildren(code ?? 0);
});
