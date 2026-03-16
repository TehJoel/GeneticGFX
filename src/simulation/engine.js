import { WORLD_HEIGHT, WORLD_WIDTH, modeConfigs } from "./config.js";

const TRAIL_SAMPLE_RATE = 4;
const MAX_TRAIL_POINTS = 90;

function createVector(x = 0, y = 0) {
  return { x, y };
}

function cloneVector(vector) {
  return createVector(vector.x, vector.y);
}

function addVector(target, delta) {
  target.x += delta.x;
  target.y += delta.y;
}

function limitVector(vector, maxMagnitude) {
  const magnitude = Math.hypot(vector.x, vector.y);
  if (magnitude > maxMagnitude && magnitude !== 0) {
    const ratio = maxMagnitude / magnitude;
    vector.x *= ratio;
    vector.y *= ratio;
  }
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mapRange(value, inMin, inMax, outMin, outMax) {
  if (inMax === inMin) {
    return outMin;
  }

  return lerp(outMin, outMax, (value - inMin) / (inMax - inMin));
}

function randomVector(maxForce) {
  const angle = Math.random() * Math.PI * 2;
  const magnitude = Math.random() * maxForce;
  return createVector(Math.cos(angle) * magnitude, Math.sin(angle) * magnitude);
}

function createDNA(lifespan, maxForce, genes = null) {
  return genes ?? Array.from({ length: lifespan }, () => randomVector(maxForce));
}

function isInsideObstacle(position, obstacles) {
  return obstacles.some(
    (obstacle) =>
      position.x > obstacle.x &&
      position.x < obstacle.x + obstacle.width &&
      position.y > obstacle.y &&
      position.y < obstacle.y + obstacle.height,
  );
}

function isOutOfBounds(position) {
  return position.x < 0 || position.x > WORLD_WIDTH || position.y < 0 || position.y > WORLD_HEIGHT;
}

export function calculateFitness(agent, settings) {
  const distanceScore = 1 / Math.max(agent.closestDistance, 1);
  let fitness = distanceScore * 1200;

  if (agent.completed) {
    const speedBonus = mapRange(agent.finishFrame, 0, settings.lifespan, 1.8, 1.05);
    fitness *= settings.completionBonus * speedBonus;
  }

  if (agent.crashed) {
    fitness *= settings.crashPenalty;
  }

  if (agent.closestDistance < settings.nearTargetThreshold) {
    fitness *= settings.nearTargetBonus;
  }

  return fitness;
}

export function pickParentRoulette(population) {
  const totalFitness = population.reduce((sum, agent) => sum + agent.fitness, 0);
  let threshold = Math.random() * Math.max(totalFitness, 1);

  for (const agent of population) {
    threshold -= agent.fitness;
    if (threshold <= 0) {
      return agent;
    }
  }

  return population[population.length - 1];
}

export function pickParentTournament(population, tournamentSize) {
  let winner = null;
  for (let index = 0; index < tournamentSize; index += 1) {
    const candidate = population[Math.floor(Math.random() * population.length)];
    if (!winner || candidate.fitness > winner.fitness) {
      winner = candidate;
    }
  }
  return winner ?? population[0];
}

function pickParent(population, settings) {
  if (settings.selectionStrategy === "tournament") {
    return pickParentTournament(population, settings.tournamentSize);
  }

  return pickParentRoulette(population);
}

function crossover(first, second, lifespan) {
  const midpoint = Math.floor(Math.random() * lifespan);
  return Array.from({ length: lifespan }, (_, index) =>
    index < midpoint ? cloneVector(first[index]) : cloneVector(second[index]),
  );
}

function mutate(genes, mutationRate, maxForce) {
  return genes.map((gene) => (Math.random() < mutationRate ? randomVector(maxForce) : cloneVector(gene)));
}

function createAgentFactory(mode, settings) {
  return (dna = createDNA(settings.lifespan, settings.maxForce)) => ({
    position: cloneVector(mode.start),
    previousPosition: cloneVector(mode.start),
    velocity: createVector(),
    acceleration: createVector(),
    dna,
    completed: false,
    crashed: false,
    fitness: 0,
    closestDistance: distance(mode.start, mode.target),
    finishFrame: settings.lifespan,
    trail: [cloneVector(mode.start)],
  });
}

export function createPopulation(createAgent, populationSize) {
  return Array.from({ length: populationSize }, () => createAgent());
}

export function findClosestAgent(population) {
  return population.reduce((best, agent) => {
    if (!best) {
      return agent;
    }
    return agent.closestDistance < best.closestDistance ? agent : best;
  }, null);
}

export function rankPopulation(population) {
  return [...population].sort((first, second) => second.fitness - first.fitness);
}

export function getSuccessRate(population) {
  return population.filter((agent) => agent.completed).length / population.length;
}

function updateDerivedState(state) {
  state.currentLeader = findClosestAgent(state.population);
  state.bestDistance = state.currentLeader
    ? state.currentLeader.closestDistance
    : distance(state.mode.start, state.mode.target);
  state.lastSuccessRate = getSuccessRate(state.population);
}

export function createSimulationState(rawSettings) {
  const mode = modeConfigs.find((entry) => entry.id === rawSettings.modeId) ?? modeConfigs[0];
  const settings = { ...rawSettings };
  const createAgent = createAgentFactory(mode, settings);

  const state = {
    settings,
    mode,
    frame: 0,
    generation: 1,
    population: createPopulation(createAgent, settings.populationSize),
    history: [],
    bestDistance: distance(mode.start, mode.target),
    lastSuccessRate: 0,
    champion: null,
    championTrail: [],
    currentLeader: null,
    renderAlpha: 0,
    createAgent,
  };

  updateDerivedState(state);
  return state;
}

export function stepSimulation(state) {
  const { population, settings, mode } = state;
  const frameIndex = Math.min(state.frame, settings.lifespan - 1);

  population.forEach((agent) => {
    if (agent.completed || agent.crashed) {
      return;
    }

    agent.previousPosition = cloneVector(agent.position);
    addVector(agent.acceleration, agent.dna[frameIndex]);
    addVector(agent.velocity, agent.acceleration);
    limitVector(agent.velocity, 4.2);
    addVector(agent.position, agent.velocity);
    agent.acceleration.x = 0;
    agent.acceleration.y = 0;

    if (frameIndex % TRAIL_SAMPLE_RATE === 0) {
      agent.trail.push(cloneVector(agent.position));
      if (agent.trail.length > MAX_TRAIL_POINTS) {
        agent.trail.shift();
      }
    }

    const targetDistance = distance(agent.position, mode.target);
    agent.closestDistance = Math.min(agent.closestDistance, targetDistance);

    if (targetDistance < mode.target.radius) {
      agent.completed = true;
      agent.position = cloneVector(mode.target);
      agent.finishFrame = frameIndex;
    }

    if (isInsideObstacle(agent.position, mode.obstacles) || isOutOfBounds(agent.position)) {
      agent.crashed = true;
    }
  });

  state.frame += 1;

  if (state.frame >= settings.lifespan) {
    evolvePopulation(state);
  } else {
    updateDerivedState(state);
  }
}

export function setRenderAlpha(state, alpha) {
  state.renderAlpha = alpha;
}

function evolvePopulation(state) {
  const { population, settings } = state;

  population.forEach((agent) => {
    agent.fitness = calculateFitness(agent, settings);
  });

  const rankedPopulation = rankPopulation(population);
  const generationBest = findClosestAgent(population);
  const successRate = getSuccessRate(population);

  state.bestDistance = generationBest.closestDistance;
  state.lastSuccessRate = successRate;
  state.champion = {
    closestDistance: generationBest.closestDistance,
    completed: generationBest.completed,
    finishFrame: generationBest.finishFrame,
  };
  state.championTrail = generationBest.trail.map(cloneVector);
  state.history = [
    ...state.history.slice(-39),
    {
      generation: state.generation,
      bestDistance: generationBest.closestDistance,
      successRate,
    },
  ];

  const elites = rankedPopulation
    .slice(0, Math.min(settings.elitismCount, population.length))
    .map((agent) => state.createAgent(agent.dna.map(cloneVector)));

  const offspringCount = Math.max(0, settings.populationSize - elites.length);
  const offspring = Array.from({ length: offspringCount }, () => {
    const parentA = pickParent(population, settings).dna;
    const parentB = pickParent(population, settings).dna;
    const dna = mutate(crossover(parentA, parentB, settings.lifespan), settings.mutationRate, settings.maxForce);
    return state.createAgent(dna);
  });

  state.population = [...elites, ...offspring];
  state.frame = 0;
  state.generation += 1;
  updateDerivedState(state);
}
