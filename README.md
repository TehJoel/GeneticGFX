# Genetic GFX

Genetic GFX is a polished browser playground for watching genetic algorithms learn in real time.

It combines a canvas-driven visual simulation with tunable evolution controls, named presets, and readable analytics so you can explore how mutation, selection, elitism, and fitness weighting change emergent behavior.

## Run

1. Install dependencies with `npm install`
2. Start the dev server with `npm run dev`
3. Build for production with `npm run build`
4. Run engine tests with `npm test`

## Deploy

- The project is packaged for static hosting.
- `vite.config.js` uses a relative base path, so the built app works on GitHub Pages and other static hosts.
- A GitHub Pages workflow is included at `.github/workflows/deploy.yml`.
- To publish from GitHub, push to `main` and enable Pages with `GitHub Actions` as the source in the repository settings.

## Included experiments

- `Corridor Arc`: A clean starter mode with one main barrier.
- `Switchback`: A longer path with two turns that rewards planning horizon.
- `Gauntlet Gate`: A narrow passage that favors precise exploitation.

## Controls

- `Presets`: Quick starting points for balanced search, broad exploration, or precision tuning.
- `Population`: Number of gliders per generation.
- `Mutation Rate`: Random gene replacement rate during reproduction.
- `Gene Length`: Number of steering impulses in each genome.
- `Completion Bonus`: How strongly successful arrivals dominate future generations.
- `Crash Penalty`: How much fitness survives after hitting an obstacle or leaving bounds.
- `Selection`: `Roulette` samples parents by fitness share, while `Tournament` picks winners from small random groups.
- `Pause`: Freeze or resume learning.
- `Reset Population`: Restart the current mode with the current settings.

## Analytics

- Live generation, best distance, success rate, and current champion distance
- A compact chart of best-distance and success-rate history across generations

## Why It’s Useful

- See convergence visually instead of only through numbers
- Compare exploration-focused versus exploitation-focused settings
- Learn how selection pressure and fitness shaping affect emergent routes
- Use presets for quick experiments, then open advanced sections when you want finer control

## Persistence

- The app stores the most recent settings in `localStorage`, so reopening the project restores your last working configuration.

## Structure

- `src/appConfig.js`: Shared UI and runtime configuration
- `src/simulation/config.js`: World dimensions and experiment mode definitions
- `src/simulation/engine.js`: Genetic algorithm state, stepping, and evolution logic
- `src/hooks/useSimulationEngine.js`: Simulation lifecycle, settings persistence, and UI-facing controls
- `src/components/SimulationCanvas.jsx`: Canvas renderer and visual effects
- `tests/engine.test.js`: Lightweight engine tests using Node's built-in test runner
