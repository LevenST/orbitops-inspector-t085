import { subtract } from "../geometry/vector.js";

export function isOccluded(cameraPosition, point, occluders) {
  return occluders.some((occluder) => segmentIntersectsBox(cameraPosition, point, occluder));
}

function segmentIntersectsBox(start, end, box) {
  const direction = subtract(end, start);
  let tMin = 0;
  let tMax = 1;

  for (let axis = 0; axis < 3; axis += 1) {
    if (Math.abs(direction[axis]) < 1e-9) {
      if (start[axis] < box.min[axis] || start[axis] > box.max[axis]) {
        return false;
      }
      continue;
    }

    const inverse = 1 / direction[axis];
    let near = (box.min[axis] - start[axis]) * inverse;
    let far = (box.max[axis] - start[axis]) * inverse;
    if (near > far) {
      [near, far] = [far, near];
    }

    tMin = Math.max(tMin, near);
    tMax = Math.min(tMax, far);
    if (tMin > tMax) {
      return false;
    }
  }

  return tMax >= 0 && tMin <= 1;
}
