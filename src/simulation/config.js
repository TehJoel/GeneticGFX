export const WORLD_WIDTH = 960;
export const WORLD_HEIGHT = 580;

const createMode = ({ id, name, blurb, hint, palette, start, target, obstacles }) => ({
  id,
  name,
  blurb,
  hint,
  palette,
  start,
  target,
  obstacles,
});

export const modeConfigs = [
  createMode({
    id: "corridor",
    name: "Corridor Arc",
    blurb: "A balanced learning problem with one central barrier and room to discover elegant curves.",
    hint: "This mode converges smoothly and is great for reading generation-to-generation progress.",
    palette: {
      background: "#07111c",
      grid: "rgba(255,255,255,0.035)",
      target: "#ffc36b",
      obstacleA: "rgba(255, 127, 150, 0.72)",
      obstacleB: "rgba(116, 242, 206, 0.22)",
    },
    start: { x: WORLD_WIDTH * 0.18, y: WORLD_HEIGHT * 0.8 },
    target: { x: WORLD_WIDTH * 0.78, y: WORLD_HEIGHT * 0.18, radius: 16 },
    obstacles: [{ x: WORLD_WIDTH * 0.42, y: WORLD_HEIGHT * 0.38, width: 170, height: 20 }],
  }),
  createMode({
    id: "switchback",
    name: "Switchback",
    blurb: "Two staggered barriers force longer-term planning and produce more dramatic failures early on.",
    hint: "Longer genomes help here because agents need enough steps to complete the final turn.",
    palette: {
      background: "#091019",
      grid: "rgba(201,223,255,0.04)",
      target: "#ffd778",
      obstacleA: "rgba(255, 141, 102, 0.7)",
      obstacleB: "rgba(99, 196, 255, 0.2)",
    },
    start: { x: WORLD_WIDTH * 0.16, y: WORLD_HEIGHT * 0.82 },
    target: { x: WORLD_WIDTH * 0.82, y: WORLD_HEIGHT * 0.16, radius: 16 },
    obstacles: [
      { x: WORLD_WIDTH * 0.32, y: WORLD_HEIGHT * 0.28, width: 20, height: 190 },
      { x: WORLD_WIDTH * 0.58, y: WORLD_HEIGHT * 0.16, width: 20, height: 220 },
    ],
  }),
  createMode({
    id: "gauntlet",
    name: "Gauntlet Gate",
    blurb: "A narrow opening rewards precision. The population usually forms a shimmering funnel before it succeeds.",
    hint: "Lower mutation often helps once a decent route emerges because the gate punishes noisy genomes.",
    palette: {
      background: "#07151d",
      grid: "rgba(255,255,255,0.03)",
      target: "#f9d66d",
      obstacleA: "rgba(255, 99, 132, 0.78)",
      obstacleB: "rgba(135, 227, 255, 0.18)",
    },
    start: { x: WORLD_WIDTH * 0.12, y: WORLD_HEIGHT * 0.82 },
    target: { x: WORLD_WIDTH * 0.82, y: WORLD_HEIGHT * 0.22, radius: 14 },
    obstacles: [
      { x: WORLD_WIDTH * 0.43, y: WORLD_HEIGHT * 0.1, width: 22, height: 170 },
      { x: WORLD_WIDTH * 0.43, y: WORLD_HEIGHT * 0.4, width: 22, height: 130 },
      { x: WORLD_WIDTH * 0.57, y: WORLD_HEIGHT * 0.18, width: 22, height: 190 },
    ],
  }),
];
