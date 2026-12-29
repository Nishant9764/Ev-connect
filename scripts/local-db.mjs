// Runs a local single-node replica set with the `mongod` found on PATH (or MONGOD_BIN).
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import mongoose from "mongoose";

mkdirSync(".data/db", { recursive: true });
const mongod = spawn(process.env.MONGOD_BIN ?? "mongod",
  ["--dbpath", ".data/db", "--replSet", "rs0", "--bind_ip", "127.0.0.1", "--port", "27017", "--quiet"],
  { stdio: ["ignore", "ignore", "inherit"] });
mongod.on("exit", (code) => process.exit(code ?? 0));

const conn = await mongoose.createConnection("mongodb://127.0.0.1:27017/?directConnection=true").asPromise();
try {
  await conn.db.admin().command({ replSetInitiate: { _id: "rs0", members: [{ _id: 0, host: "127.0.0.1:27017" }] } });
} catch (error) {
  if (error.codeName !== "AlreadyInitialized") throw error;
}
await conn.close();
console.log("MongoDB replica set rs0 ready on 127.0.0.1:27017");
