import { add } from "../geometry/vector.js";

export function loadSite(rawSite) {
  const site = structuredClone(rawSite);
  assertArray(site.assets, "assets");
  assertArray(site.hotspots, "hotspots");
  assertArray(site.zones, "zones");
  assertArray(site.occluders, "occluders");

  const assetsById = new Map(site.assets.map((asset) => [asset.id, asset]));
  for (const hotspot of site.hotspots) {
    if (hotspot.assetId && !assetsById.has(hotspot.assetId)) {
      throw new Error(`Hotspot ${hotspot.id} references missing asset ${hotspot.assetId}`);
    }
  }

  return {
    ...site,
    assets: site.assets.map(normalizeAsset),
    hotspots: site.hotspots.map((hotspot) => normalizeHotspot(hotspot, assetsById)),
    zones: site.zones.map(normalizeZone),
    assetsById
  };
}

function normalizeAsset(asset) {
  return {
    ...asset,
    activeWindow: normalizeWindow(asset.activeWindow),
    position: assertPoint(asset.position, `asset ${asset.id} position`)
  };
}

function normalizeHotspot(hotspot, assetsById) {
  const linkedAsset = hotspot.assetId ? assetsById.get(hotspot.assetId) : null;
  const basePosition = hotspot.position ?? linkedAsset?.position;
  const localOffset = hotspot.localOffset ?? [0, 0, 0];

  return {
    ...hotspot,
    activeWindow: normalizeWindow(hotspot.activeWindow),
    position: add(assertPoint(basePosition, `hotspot ${hotspot.id} position`), localOffset),
    radiusPx: hotspot.radiusPx ?? 24,
    priority: hotspot.priority ?? 0
  };
}

function normalizeZone(zone) {
  return {
    ...zone,
    polygon: zone.polygon.map((point) => assertPoint(point, `zone ${zone.id} polygon`)),
    heightRange: zone.heightRange ?? [Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY]
  };
}

function normalizeWindow(window) {
  if (!window) {
    return [Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY];
  }
  if (!Array.isArray(window) || window.length !== 2) {
    throw new Error("activeWindow must be [startMs, endMs]");
  }
  return window;
}

function assertArray(value, field) {
  if (!Array.isArray(value)) {
    throw new Error(`${field} must be an array`);
  }
}

function assertPoint(value, label) {
  if (!Array.isArray(value) || value.length !== 3) {
    throw new Error(`${label} must be [x, y, z]`);
  }
  return value;
}
