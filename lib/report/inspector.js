import { createOrbitCamera, projectPoint } from "../camera/orbitCamera.js";
import { loadSite } from "../data/normalize.js";
import { pickOverlay } from "../interaction/hitTest.js";
import { buildScene } from "../scene/buildScene.js";
import { isOccluded } from "../visibility/occlusion.js";

export function buildInspectionReport(rawSite, { timeMs, pointer }) {
  const site = loadSite(rawSite);
  const scene = buildScene(site, timeMs);
  const camera = createOrbitCamera(site.camera, site.viewport);
  const overlays = scene.nodes.map((node) => buildOverlay(node, camera, site.occluders));
  const hitTest = pickOverlay(overlays, pointer);

  return {
    siteId: site.siteId,
    timeMs,
    pointer,
    pickedId: hitTest.pickedId,
    zoneOccupancy: scene.zoneOccupancy,
    overlays,
    candidates: hitTest.candidates
  };
}

function buildOverlay(node, camera, occluders) {
  const projection = projectPoint(camera, node.position);
  if (!projection.visible) {
    return {
      ...baseOverlay(node),
      visible: false,
      hiddenReason: projection.reason,
      depth: projection.depth
    };
  }

  if (isOccluded(camera.position, node.position, occluders)) {
    return {
      ...baseOverlay(node),
      visible: false,
      hiddenReason: "occluded",
      depth: projection.depth,
      screen: projection.screen
    };
  }

  return {
    ...baseOverlay(node),
    visible: true,
    depth: projection.depth,
    screen: projection.screen
  };
}

function baseOverlay(node) {
  return {
    id: node.id,
    kind: node.kind,
    label: node.label,
    radiusPx: node.radiusPx ?? 18,
    priority: node.priority,
    position: node.position
  };
}
