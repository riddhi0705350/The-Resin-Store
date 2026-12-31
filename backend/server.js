require("dotenv").config();
const fs = require("fs");
const net = require("net");
const path = require("path");
const { spawn } = require("child_process");
const mongoose = require("mongoose");
const { createApp } = require("./app");
const { seedDatabase } = require("./seed");

const PORT = Number(process.env.PORT || 8000);
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/resin-store";
const LOCAL_MONGO_PORT = 27017;

function isPortOpen(host, port, timeoutMs = 1000) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;

    const done = (result) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(result);
    };

    socket.setTimeout(timeoutMs);
    socket.once("connect", () => done(true));
    socket.once("timeout", () => done(false));
    socket.once("error", () => done(false));
    socket.connect(port, host);
  });
}

function findMongodExecutable() {
  const serverRoot = "C:\\Program Files\\MongoDB\\Server";
  if (fs.existsSync(serverRoot)) {
    const versions = fs
      .readdirSync(serverRoot)
      .sort()
      .reverse();
    for (const ver of versions) {
      const candidate = path.join(serverRoot, ver, "bin", "mongod.exe");
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }
  return "mongod";
}

let managedMongod = null;

async function ensureLocalMongoRunning() {
  if (await isPortOpen("127.0.0.1", LOCAL_MONGO_PORT)) {
    return;
  }

  // Only auto-start local MongoDB if MONGO_URI points to localhost/127.0.0.1
  if (!/127\.0\.0\.1|localhost/.test(MONGO_URI)) {
    return;
  }

  const mongodPath = findMongodExecutable();
  const dataDir = path.join(__dirname, "data", "mongodb");
  const logFile = path.join(__dirname, "data", "mongod.log");

  fs.mkdirSync(dataDir, { recursive: true });

  console.log("Starting local MongoDB automatically (diagnostic capture disabled)...");
  managedMongod = spawn(
    mongodPath,
    [
      "--dbpath",
      dataDir,
      "--port",
      String(LOCAL_MONGO_PORT),
      "--bind_ip",
      "127.0.0.1",
      "--setParameter",
      "diagnosticDataCollectionEnabled=false",
      "--logpath",
      logFile,
      "--logappend",
    ],
    {
      stdio: "ignore",
      windowsHide: true,
    }
  );

  managedMongod.on("error", (err) => {
    console.error("Could not auto-start MongoDB:", err.message);
  });

  // Wait up to 15 seconds for port 27017
  for (let i = 0; i < 30; i += 1) {
    if (await isPortOpen("127.0.0.1", LOCAL_MONGO_PORT, 500)) {
      console.log("Local MongoDB is ready!");
      return;
    }
    await new Promise((r) => setTimeout(r, 500));
  }

  console.warn("Timed out waiting for local MongoDB; attempting Mongoose connection anyway...");
}

async function startServer() {
  try {
    await ensureLocalMongoRunning();
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB Connected Successfully!");

    // Auto-seed starter catalog & admin account when DB is empty (and refresh legacy SVG marks)
    await seedDatabase({ closeConnection: false });

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`Resinera Backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server Startup Error:", error.message);
    process.exit(1);
  }
}

function shutdown() {
  if (managedMongod && !managedMongod.killed) {
    managedMongod.kill();
  }
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

startServer();
