/**
 * Starts Express backend (server/) and Vite frontend (client/) together
 * with zero extra dependencies. Cleanly shuts down both on Ctrl+C.
 */
const { spawn } = require("child_process");
const path = require("path");

const rootDir = path.join(__dirname, "..");
const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";

function start(name, cwd, args) {
  const child = spawn(npmCmd, args, {
    cwd,
    stdio: "inherit",
    shell: process.platform === "win32"
  });
  child.on("exit", (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  return child;
}

console.log("Starting DISEK backend (server/) and frontend (client/)...");
const serverProc = start("server", path.join(rootDir, "server"), ["run", "dev"]);
const clientProc = start("client", path.join(rootDir, "client"), ["run", "dev"]);

function shutdown() {
  try { serverProc.kill(); } catch {}
  try { clientProc.kill(); } catch {}
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
