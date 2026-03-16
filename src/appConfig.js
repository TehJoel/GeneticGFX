import { modeConfigs } from "./simulation/config.js";

export const DEFAULT_SETTINGS = {
  populationSize: 72,
  mutationRate: 0.04,
  lifespan: 240,
  maxForce: 0.18,
  trailAlpha: 0.1,
  modeId: modeConfigs[0].id,
  completionBonus: 3.4,
  crashPenalty: 0.14,
  nearTargetThreshold: 90,
  nearTargetBonus: 1.2,
  elitismCount: 2,
  selectionStrategy: "roulette",
  tournamentSize: 5,
};

export const SIMULATION_STEP_MS = 1000 / 60;
export const UI_SYNC_MS = 100;

export const PRESETS = [
  {
    key: "balanced",
    label: "Balanced",
    description: "A steady baseline with moderate mutation and soft elitism.",
    settings: {
      populationSize: 72,
      mutationRate: 0.04,
      lifespan: 240,
      completionBonus: 3.4,
      crashPenalty: 0.14,
      nearTargetThreshold: 90,
      nearTargetBonus: 1.2,
      elitismCount: 2,
      selectionStrategy: "roulette",
      tournamentSize: 5,
      modeId: modeConfigs[0].id,
    },
  },
  {
    key: "exploration",
    label: "Exploration",
    description: "Broader search pressure with more mutation and gentler crash punishment.",
    settings: {
      populationSize: 96,
      mutationRate: 0.07,
      lifespan: 300,
      completionBonus: 2.9,
      crashPenalty: 0.22,
      nearTargetThreshold: 110,
      nearTargetBonus: 1.15,
      elitismCount: 1,
      selectionStrategy: "tournament",
      tournamentSize: 4,
      modeId: modeConfigs[1].id,
    },
  },
  {
    key: "precision",
    label: "Precision",
    description: "Sharper exploitation with lower mutation and stronger survival of top genomes.",
    settings: {
      populationSize: 80,
      mutationRate: 0.02,
      lifespan: 260,
      completionBonus: 4.1,
      crashPenalty: 0.1,
      nearTargetThreshold: 70,
      nearTargetBonus: 1.35,
      elitismCount: 4,
      selectionStrategy: "roulette",
      tournamentSize: 6,
      modeId: modeConfigs[2].id,
    },
  },
];

const evolutionControls = [
  {
    key: "populationSize",
    label: "Population",
    description: "How many gliders compete in each generation.",
    min: 24,
    max: 140,
    step: 4,
    getInputValue: (settings) => settings.populationSize,
    formatValue: (value) => String(value),
    parseInputValue: (value) => Number(value),
  },
  {
    key: "mutationRate",
    label: "Mutation Rate",
    description: "How aggressively new random steering impulses enter the gene pool.",
    min: 0,
    max: 12,
    step: 1,
    getInputValue: (settings) => Math.round(settings.mutationRate * 100),
    formatValue: (value) => `${Math.round(value * 100)}%`,
    parseInputValue: (value) => Number(value) / 100,
  },
  {
    key: "lifespan",
    label: "Gene Length",
    description: "How many steering decisions each genome can make before breeding.",
    min: 120,
    max: 420,
    step: 20,
    getInputValue: (settings) => settings.lifespan,
    formatValue: (value) => String(value),
    parseInputValue: (value) => Number(value),
  },
];

const fitnessControls = [
  {
    key: "completionBonus",
    label: "Completion Bonus",
    description: "How strongly successful arrivals dominate reproduction.",
    min: 20,
    max: 50,
    step: 1,
    getInputValue: (settings) => Math.round(settings.completionBonus * 10),
    formatValue: (value) => value.toFixed(1),
    parseInputValue: (value) => Number(value) / 10,
  },
  {
    key: "crashPenalty",
    label: "Crash Penalty",
    description: "How much fitness survives after a collision.",
    min: 5,
    max: 40,
    step: 1,
    getInputValue: (settings) => Math.round(settings.crashPenalty * 100),
    formatValue: (value) => `${Math.round(value * 100)}%`,
    parseInputValue: (value) => Number(value) / 100,
  },
  {
    key: "nearTargetThreshold",
    label: "Near Target Radius",
    description: "Distance where near-misses start receiving an extra reward.",
    min: 40,
    max: 180,
    step: 10,
    getInputValue: (settings) => settings.nearTargetThreshold,
    formatValue: (value) => `${value} px`,
    parseInputValue: (value) => Number(value),
  },
  {
    key: "nearTargetBonus",
    label: "Near Target Bonus",
    description: "How much almost-successful routes get boosted.",
    min: 10,
    max: 18,
    step: 1,
    getInputValue: (settings) => Math.round(settings.nearTargetBonus * 10),
    formatValue: (value) => value.toFixed(1),
    parseInputValue: (value) => Number(value) / 10,
  },
];

const selectionControls = [
  {
    key: "elitismCount",
    label: "Elite Survivors",
    description: "Top genomes copied directly into the next generation.",
    min: 0,
    max: 8,
    step: 1,
    getInputValue: (settings) => settings.elitismCount,
    formatValue: (value) => String(value),
    parseInputValue: (value) => Number(value),
  },
  {
    key: "tournamentSize",
    label: "Tournament Size",
    description: "How many candidates compete when tournament selection is active.",
    min: 2,
    max: 10,
    step: 1,
    getInputValue: (settings) => settings.tournamentSize,
    formatValue: (value) => String(value),
    parseInputValue: (value) => Number(value),
  },
];

export const CONTROL_GROUPS = [
  {
    key: "presets",
    title: "Presets",
    description: "Apply named starting points to learn the search space faster.",
  },
  {
    key: "modes",
    title: "Experiment",
    description: "Switch the arena to stress different kinds of learned behavior.",
  },
  {
    key: "evolution",
    title: "Evolution Settings",
    description: "Tune search breadth, noise, and planning horizon.",
    controls: evolutionControls,
  },
  {
    key: "fitness",
    title: "Fitness Weights",
    description: "Decide what the algorithm should reward most strongly.",
    controls: fitnessControls,
  },
  {
    key: "selection",
    title: "Selection",
    description: "Choose how parents are selected and how much top-lineage memory survives.",
    controls: selectionControls,
  },
];

export const SELECTION_STRATEGIES = [
  {
    value: "roulette",
    label: "Roulette",
    description: "Parents are sampled proportionally to fitness.",
  },
  {
    value: "tournament",
    label: "Tournament",
    description: "Small random groups compete and the fittest candidate wins each draw.",
  },
];
