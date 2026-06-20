import { cross, dot, normalize, scale, subtract, toRadians } from "../geometry/vector.js";

export function createOrbitCamera(config, viewport) {
  const yaw = toRadians(config.yawDeg);
  const pitch = toRadians(config.pitchDeg);
  const forward = normalize([
    Math.cos(pitch) * Math.cos(yaw),
    Math.cos(pitch) * Math.sin(yaw),
    -Math.sin(pitch)
  ]);
  const worldUp = [0, 0, 1];
  const right = normalize(cross(forward, worldUp));
  const up = normalize(cross(right, forward));
  const position = subtract(config.target, scale(forward, config.distance));

  return {
    viewport,
    position,
    forward,
    right,
    up,
    near: config.near,
    far: config.far,
    fovRad: toRadians(config.fovDeg)
  };
}

export function projectPoint(camera, point) {
  const relative = subtract(point, camera.position);
  const depth = dot(relative, camera.forward);
  if (depth < camera.near || depth > camera.far) {
    return { visible: false, reason: "depth", depth };
  }

  const halfHeight = Math.tan(camera.fovRad / 2) * depth;
  const halfWidth = halfHeight * (camera.viewport.width / camera.viewport.height);
  const projectedX = dot(relative, camera.right) / halfWidth;
  const projectedY = dot(relative, camera.up) / halfHeight;

  if (Math.abs(projectedX) > 1 || Math.abs(projectedY) > 1) {
    return { visible: false, reason: "frustum", depth };
  }

  return {
    visible: true,
    depth,
    screen: [
      Math.round(((projectedX + 1) / 2) * camera.viewport.width),
      Math.round(((1 - projectedY) / 2) * camera.viewport.height)
    ]
  };
}
