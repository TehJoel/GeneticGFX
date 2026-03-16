export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function interpolatePoint(from, to, alpha) {
  if (!from || !to) {
    return to ?? from ?? { x: 0, y: 0 };
  }

  return {
    x: lerp(from.x, to.x, alpha),
    y: lerp(from.y, to.y, alpha),
  };
}
