export function add(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function subtract(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function scale(a, amount) {
  return [a[0] * amount, a[1] * amount, a[2] * amount];
}

export function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

export function length(a) {
  return Math.sqrt(dot(a, a));
}

export function normalize(a) {
  const magnitude = length(a);
  if (magnitude === 0) {
    return [0, 0, 0];
  }
  return scale(a, 1 / magnitude);
}

export function distance(a, b) {
  return length(subtract(a, b));
}

export function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}
