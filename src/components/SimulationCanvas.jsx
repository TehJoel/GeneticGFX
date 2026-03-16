import { useEffect, useRef } from "react";
import { WORLD_HEIGHT, WORLD_WIDTH } from "../simulation/config";
import { drawAgents } from "./canvas/agents";
import {
  drawCanvasBase,
  drawGrid,
  drawLabels,
  drawObstacles,
  drawStageGlow,
  drawStart,
  drawTarget,
} from "./canvas/stage";
import { buildLeaderTrail, drawGradientTrail, drawTrail } from "./canvas/trails";

export default function SimulationCanvas({ simulationRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animationFrameId = 0;

    const render = (timestamp) => {
      const simulation = simulationRef.current;
      const { mode, population, currentLeader, championTrail, settings, renderAlpha } = simulation;
      const leaderTrail = buildLeaderTrail(currentLeader, renderAlpha);

      drawCanvasBase(ctx, mode, settings.trailAlpha);
      drawStageGlow(ctx, mode);
      drawGrid(ctx, mode.palette.grid);
      drawGradientTrail(ctx, championTrail, "rgba(255, 255, 255, 0.18)", "rgba(255, 255, 255, 0.95)", 6, 0.8);
      drawTrail(ctx, championTrail, "rgba(255, 255, 255, 0.5)", 2.2, 0.7);
      drawGradientTrail(ctx, leaderTrail, "rgba(143, 210, 255, 0.08)", "rgba(143, 210, 255, 0.96)", 4, 0.95);
      drawStart(ctx, mode);
      drawTarget(ctx, mode, timestamp);
      drawObstacles(ctx, mode);
      drawAgents(ctx, population, currentLeader, renderAlpha);
      drawLabels(ctx, mode);

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [simulationRef]);

  return <canvas ref={canvasRef} width={WORLD_WIDTH} height={WORLD_HEIGHT} className="sim-canvas" />;
}
