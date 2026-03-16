import { WORLD_HEIGHT, WORLD_WIDTH } from "../../simulation/config";

export function drawCanvasBase(ctx, mode, trailAlpha) {
  ctx.save();
  ctx.globalAlpha = trailAlpha;
  ctx.fillStyle = mode.palette.background ?? "rgb(5, 11, 20)";
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  ctx.restore();
}

export function drawGrid(ctx, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  for (let x = 0; x < WORLD_WIDTH; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, WORLD_HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y < WORLD_HEIGHT; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WORLD_WIDTH, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawStageGlow(ctx, mode) {
  ctx.save();
  const startGlow = ctx.createRadialGradient(mode.start.x, mode.start.y, 12, mode.start.x, mode.start.y, 120);
  startGlow.addColorStop(0, "rgba(116, 242, 206, 0.22)");
  startGlow.addColorStop(1, "rgba(116, 242, 206, 0)");
  ctx.fillStyle = startGlow;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  const targetGlow = ctx.createRadialGradient(
    mode.target.x,
    mode.target.y,
    16,
    mode.target.x,
    mode.target.y,
    140,
  );
  targetGlow.addColorStop(0, "rgba(255, 195, 107, 0.28)");
  targetGlow.addColorStop(1, "rgba(255, 195, 107, 0)");
  ctx.fillStyle = targetGlow;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  ctx.restore();
}

export function drawTarget(ctx, mode, timestamp) {
  const pulse = Math.sin(timestamp * 0.0045) * 3;
  const radius = mode.target.radius + pulse;
  ctx.save();
  const glow = ctx.createRadialGradient(mode.target.x, mode.target.y, 2, mode.target.x, mode.target.y, 46);
  glow.addColorStop(0, `${mode.palette.target}f2`);
  glow.addColorStop(1, `${mode.palette.target}00`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(mode.target.x, mode.target.y, 46, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = mode.palette.target;
  ctx.beginPath();
  ctx.arc(mode.target.x, mode.target.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawStart(ctx, mode) {
  ctx.save();
  ctx.strokeStyle = "rgba(116, 242, 206, 0.82)";
  ctx.fillStyle = "rgba(116, 242, 206, 0.2)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(mode.start.x, mode.start.y, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawObstacles(ctx, mode) {
  mode.obstacles.forEach((obstacle) => {
    const gradient = ctx.createLinearGradient(
      obstacle.x,
      obstacle.y,
      obstacle.x + obstacle.width,
      obstacle.y + obstacle.height,
    );
    gradient.addColorStop(0, mode.palette.obstacleA);
    gradient.addColorStop(1, mode.palette.obstacleB);
    ctx.fillStyle = gradient;
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
  });
}

export function drawLabels(ctx, mode) {
  ctx.save();
  ctx.font = '600 14px "Space Grotesk", sans-serif';
  ctx.fillStyle = "rgba(239, 247, 255, 0.84)";
  ctx.fillText("Spawn", mode.start.x - 20, mode.start.y - 22);
  ctx.fillText("Goal", mode.target.x - 14, mode.target.y - 24);
  ctx.restore();
}
