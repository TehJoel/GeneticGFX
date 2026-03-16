import { interpolatePoint } from "./utils";

export function drawTrail(ctx, points, strokeStyle, lineWidth, alpha = 1) {
  if (!points || points.length < 2) {
    return;
  }

  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.globalAlpha = alpha;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) {
      ctx.moveTo(point.x, point.y);
    } else {
      ctx.lineTo(point.x, point.y);
    }
  });
  ctx.stroke();
  ctx.restore();
}

export function drawGradientTrail(ctx, points, startColor, endColor, lineWidth, alpha = 1) {
  if (!points || points.length < 2) {
    return;
  }

  const first = points[0];
  const last = points[points.length - 1];
  const gradient = ctx.createLinearGradient(first.x, first.y, last.x, last.y);
  gradient.addColorStop(0, startColor);
  gradient.addColorStop(1, endColor);
  drawTrail(ctx, points, gradient, lineWidth, alpha);
}

export function buildLeaderTrail(agent, alpha) {
  if (!agent) {
    return [];
  }

  return [...agent.trail.slice(-89), interpolatePoint(agent.previousPosition, agent.position, alpha)];
}
