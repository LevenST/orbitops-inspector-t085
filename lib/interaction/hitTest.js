import { distance } from "../geometry/vector.js";

export function pickOverlay(overlays, pointer) {
  const candidates = overlays
    .filter((overlay) => overlay.visible)
    .map((overlay) => {
      const screenDistance = distance([pointer[0], pointer[1], 0], [overlay.screen[0], overlay.screen[1], 0]);
      return {
        id: overlay.id,
        kind: overlay.kind,
        screen: overlay.screen,
        radiusPx: overlay.radiusPx,
        priority: overlay.priority,
        depth: overlay.depth,
        screenDistance,
        eligible: screenDistance <= overlay.radiusPx
      };
    });

  const picked = candidates
    .filter((candidate) => candidate.eligible)
    .sort((left, right) => {
      const leftScore = scoreCandidate(left);
      const rightScore = scoreCandidate(right);
      if (leftScore !== rightScore) {
        return leftScore - rightScore;
      }
      return right.priority - left.priority;
    })[0];

  return {
    pickedId: picked?.id ?? null,
    candidates
  };
}

function scoreCandidate(candidate) {
  return candidate.screenDistance - candidate.priority * 0.8 + candidate.depth * 0.03;
}
