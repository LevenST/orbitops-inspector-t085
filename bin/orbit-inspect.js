#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { buildInspectionReport } from "../lib/report/inspector.js";

const args = parseArgs(process.argv.slice(2));
const fixturePath = resolve(args.fixture ?? "./fixtures/factory-floor.json");
const rawSite = JSON.parse(await readFile(fixturePath, "utf8"));
const report = buildInspectionReport(rawSite, {
  timeMs: Number(args.time ?? 1650),
  pointer: parsePointer(args.pointer ?? "628,288")
});

console.log(JSON.stringify(report, null, 2));

function parseArgs(argv) {
  const parsed = {};
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index]?.replace(/^--/, "");
    parsed[key] = argv[index + 1];
  }
  return parsed;
}

function parsePointer(value) {
  const [x, y] = value.split(",").map(Number);
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new Error("pointer must be x,y");
  }
  return [x, y];
}
