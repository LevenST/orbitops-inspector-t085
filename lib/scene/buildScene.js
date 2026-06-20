export function buildScene(site, timeMs) {
  const activeAssets = site.assets.filter((asset) => isActive(asset.activeWindow, timeMs));
  const activeAssetIds = new Set(activeAssets.map((asset) => asset.id));
  const nodes = [
    ...activeAssets.map((asset) => ({
      id: asset.id,
      kind: "asset",
      label: asset.label,
      type: asset.type,
      position: [asset.position[0], asset.position[1], asset.position[2] + asset.height],
      priority: 1
    })),
    ...site.hotspots
      .filter((hotspot) => isActive(hotspot.activeWindow, timeMs))
      .filter((hotspot) => !hotspot.assetId || activeAssetIds.has(hotspot.assetId))
      .map((hotspot) => ({
        id: hotspot.id,
        kind: "hotspot",
        label: hotspot.label,
        position: hotspot.position,
        radiusPx: hotspot.radiusPx,
        priority: hotspot.priority
      }))
  ];

  return {
    timeMs,
    nodes,
    zoneOccupancy: site.zones.map((zone) => ({
      id: zone.id,
      label: zone.label,
      assetIds: activeAssets
        .filter((asset) => isAssetInsideZone(asset, zone))
        .map((asset) => asset.id)
        .sort()
    }))
  };
}

export function isActive(activeWindow, timeMs) {
  return timeMs >= activeWindow[0] && timeMs <= activeWindow[1];
}

function isAssetInsideZone(asset, zone) {
  const [minHeight, maxHeight] = zone.heightRange;
  const [x, y, z] = asset.position;
  return z >= minHeight && z <= maxHeight && pointInPolygon([x, y], zone.polygon);
}

function pointInPolygon(point, polygon) {
  const [x, y] = point;
  let inside = false;

  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
    const [xi, yi] = polygon[index];
    const [xj, yj] = polygon[previous];
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersects) {
      inside = !inside;
    }
  }

  return inside;
}
