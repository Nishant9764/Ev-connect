// One command demo: local MongoDB (downloaded on first run), demo data, then the dev server.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { MongoMemoryReplSet } from "mongodb-memory-server";

if (!existsSync(".env")) {
  writeFileSync(".env", [
    "MONGODB_URI=mongodb://127.0.0.1:27017/ev-connect?replicaSet=rs0",
    `AUTH_SECRET=${randomBytes(32).toString("base64url")}`,
    "APP_URL=http://localhost:3000",
    "DEMO_MODE=true",
    "SEED_PASSWORD=EvDemo@2026",
    "",
  ].join("\n"));
  console.log("Created .env for local demo use.");
}
const env = Object.fromEntries(readFileSync(".env", "utf8").split("\n").filter((l) => /^\w+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/\s+#.*$/, "").trim()]));

let db;
if (/\/\/(127\.0\.0\.1|localhost):27017/.test(env.MONGODB_URI)) {
  mkdirSync(".data/demo", { recursive: true });
  console.log("Starting MongoDB (the first run downloads it, which can take a few minutes)…");
  db = await MongoMemoryReplSet.create({
    replSet: { name: "rs0", count: 1, storageEngine: "wiredTiger" },
    instanceOpts: [{ port: 27017, dbPath: ".data/demo" }],
  });
}
// Must not block this process: it has to keep reading the database's output.
await new Promise((resolve, reject) => spawn("npm run seed", { stdio: "inherit", shell: true })
  .on("exit", (code) => (code ? reject(new Error("Seeding failed")) : resolve())));
const app = spawn("npx next dev -p 3000", { stdio: "inherit", shell: true });
const stop = async () => { app.kill(); await db?.stop({ doCleanup: false }); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
app.on("exit", stop);
