import { readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildInspectionReport } from "../lib/report/inspector.js";

const fixture = JSON.parse(await readFile(new URL("../fixtures/factory-floor.json", import.meta.url), "utf8"));

test("inspection report picks the visible north-dock overlay", () => {
  const report = buildInspectionReport(fixture, { timeMs: 1650, pointer: [267, 262] });

  assert.equal(report.pickedId, "north-dock");
  assert.equal(report.candidates.find((candidate) => candidate.id === "north-dock").eligible, true);
});

test("occluded pump hotspot is projected but not eligible for picking", () => {
  const report = buildInspectionReport(fixture, { timeMs: 1650, pointer: [267, 262] });
  const pump = report.overlays.find((overlay) => overlay.id === "pump-A" && overlay.kind === "hotspot");

  assert.equal(pump.visible, false);
  assert.equal(pump.hiddenReason, "occluded");
  assert.deepEqual(pump.screen.length, 2);
});

test("zone occupancy uses active assets only", () => {
  const report = buildInspectionReport(fixture, { timeMs: 1650, pointer: [267, 262] });
  const coldChain = report.zoneOccupancy.find((zone) => zone.id === "cold-chain");

  assert.deepEqual(coldChain.assetIds, ["cart-22", "pump-A"]);
  assert.equal(coldChain.assetIds.includes("forklift-17"), false);
});

test("linked hotspots disappear when their asset is outside the active window", () => {
  const earlyReport = buildInspectionReport(fixture, { timeMs: 1100, pointer: [267, 262] });
  const lateReport = buildInspectionReport(fixture, { timeMs: 1650, pointer: [267, 262] });

  assert.ok(earlyReport.overlays.some((overlay) => overlay.id === "forklift-17"));
  assert.equal(lateReport.overlays.some((overlay) => overlay.id === "forklift-17"), false);
});
