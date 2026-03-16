import test from "node:test";
import assert from "node:assert/strict";

import { DEFAULT_SETTINGS } from "../src/appConfig.js";
import {
  calculateFitness,
  createSimulationState,
  findClosestAgent,
  getSuccessRate,
  pickParentRoulette,
  pickParentTournament,
  rankPopulation,
  stepSimulation,
} from "../src/simulation/engine.js";

function createTestSettings(overrides = {}) {
  return {
    ...DEFAULT_SETTINGS,
    modeId: "corridor",
    ...overrides,
  };
}

test("calculateFitness rewards completion and penalizes crashes", () => {
  const settings = createTestSettings({ lifespan: 200 });
  const completedAgent = {
    closestDistance: 10,
    completed: true,
    crashed: false,
    finishFrame: 20,
  };
  const crashedAgent = {
    closestDistance: 10,
    completed: false,
    crashed: true,
    finishFrame: settings.lifespan,
  };

  const completedFitness = calculateFitness(completedAgent, settings);
  const crashedFitness = calculateFitness(crashedAgent, settings);

  assert.ok(completedFitness > crashedFitness);
});

test("selection helpers prefer fitter candidates deterministically with stubbed randomness", () => {
  const population = [{ fitness: 1 }, { fitness: 3 }, { fitness: 6 }];
  const originalRandom = Math.random;

  Math.random = () => 0.95;
  assert.equal(pickParentRoulette(population), population[2]);

  let calls = 0;
  const tournamentDraws = [0.0, 0.9, 0.6];
  Math.random = () => tournamentDraws[calls++];
  assert.equal(pickParentTournament(population, 3), population[2]);

  Math.random = originalRandom;
});

test("population helpers expose closest agent, success rate, and ranking", () => {
  const population = [
    { closestDistance: 40, completed: false, fitness: 4 },
    { closestDistance: 15, completed: true, fitness: 10 },
    { closestDistance: 25, completed: true, fitness: 7 },
  ];

  assert.equal(findClosestAgent(population), population[1]);
  assert.equal(getSuccessRate(population), 2 / 3);
  assert.deepEqual(rankPopulation(population), [population[1], population[2], population[0]]);
});

test("elitism carries top genomes into the next generation", () => {
  const settings = createTestSettings({
    populationSize: 4,
    elitismCount: 2,
    mutationRate: 0,
    lifespan: 1,
    maxForce: 0,
  });
  const state = createSimulationState(settings);

  state.population.forEach((agent, index) => {
    agent.dna = [{ x: index + 1, y: 0 }];
    agent.closestDistance = 100 - index * 20;
    agent.completed = index >= 2;
    agent.finishFrame = agent.completed ? 0 : settings.lifespan;
    agent.fitness = 0;
  });

  stepSimulation(state);

  assert.equal(state.generation, 2);
  const eliteGenes = state.population.slice(0, 2).map((agent) => agent.dna[0].x).sort((a, b) => a - b);
  assert.deepEqual(eliteGenes, [3, 4]);
});
