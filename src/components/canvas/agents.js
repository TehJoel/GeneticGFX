import { WORLD_WIDTH } from "../../simulation/config";
import { interpolatePoint, lerp } from "./utils";

function drawAgentGlow(ctx, x, y, radius, fillStyle, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMotionStreak(ctx, x, y, velocity, color, isLeader) {
  const speed = Math.hypot(velocity.x, velocity.y);
  if (speed < 0.2) {
    return;
  }

  const stretch = Math.min(24, 8 + speed * 3.4 + (isLeader ? 4 : 0));
  const width = isLeader ? 2.6 : 1.6;
  const nx = velocity.x / speed;
  const ny = velocity.y / speed;

  ctx.save();
  const gradient = ctx.createLinearGradient(x, y, x - nx * stretch, y - ny * stretch);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.strokeStyle = gradient;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - nx * stretch, y - ny * stretch);
  ctx.stroke();
  ctx.restore();
}

export function drawAgents(ctx, population, currentLeader, alpha) {
  population.forEach((agent) => {
    const drawPosition = interpolatePoint(agent.previousPosition, agent.position, alpha);
    const heading = Math.atan2(agent.velocity.y, agent.velocity.x);
    const speed = Math.hypot(agent.velocity.x, agent.velocity.y);
    const energy = 1 - Math.min(agent.closestDistance / WORLD_WIDTH, 1);
    const hue = lerp(198, 34, energy);
    const isLeader = currentLeader === agent;
    const fillColor = agent.completed
      ? "rgba(255, 209, 122, 0.96)"
      : agent.crashed
        ? "rgba(255, 118, 147, 0.26)"
        : `hsla(${hue}, 88%, 72%, 0.84)`;
    const glowColor = agent.completed
      ? "rgba(255, 209, 122, 0.24)"
      : agent.crashed
        ? "rgba(255, 118, 147, 0.08)"
        : `hsla(${hue}, 88%, 72%, ${0.12 + speed * 0.025})`;

    drawMotionStreak(
      ctx,
      drawPosition.x,
      drawPosition.y,
      agent.velocity,
      isLeader ? "rgba(255, 255, 255, 0.95)" : `hsla(${hue}, 88%, 72%, 0.55)`,
      isLeader,
    );
    drawAgentGlow(ctx, drawPosition.x, drawPosition.y, isLeader ? 11 : 7, glowColor, isLeader ? 0.95 : 0.8);

    ctx.save();
    ctx.translate(drawPosition.x, drawPosition.y);
    ctx.rotate(heading);
    ctx.scale(isLeader ? 1.18 : 1 + Math.min(speed * 0.035, 0.24), 1);
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.moveTo(isLeader ? 13 : 10, 0);
    ctx.lineTo(-6, 4);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-6, -4);
    ctx.closePath();
    ctx.fill();

    if (isLeader) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  });
}
