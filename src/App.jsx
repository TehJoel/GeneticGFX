import { useState } from "react";
import { CONTROL_GROUPS, PRESETS, SELECTION_STRATEGIES } from "./appConfig";
import HistoryChart from "./components/HistoryChart";
import SimulationCanvas from "./components/SimulationCanvas";
import { useSimulationEngine } from "./hooks/useSimulationEngine";
import { modeConfigs } from "./simulation/config";

const OPEN_SECTIONS_BY_DEFAULT = new Set(["presets", "modes", "evolution"]);

function describePhase(simulation) {
  if (simulation.lastSuccessRate > 0.3) {
    return "The population has a stable route. Watch how the blue leader line and white champion path start to overlap.";
  }

  if (simulation.history.length > 6 && simulation.bestDistance < 160) {
    return "A workable strategy is forming. The strongest agents are beginning to reuse the same corridor.";
  }

  if (simulation.generation < 4) {
    return "This is the exploration phase. Most gliders are still random, so focus on the overall plume instead of any single agent.";
  }

  return "Selection pressure is starting to matter. Look for one or two cleaner arcs that keep appearing from generation to generation.";
}

export default function App() {
  const {
    settings,
    running,
    setRunning,
    simulation,
    simulationRef,
    updateSetting,
    applyPreset,
    resetSimulation,
  } = useSimulationEngine();
  const [expandedSections, setExpandedSections] = useState(() =>
    Object.fromEntries(CONTROL_GROUPS.map((group) => [group.key, OPEN_SECTIONS_BY_DEFAULT.has(group.key)])),
  );
  const mode = simulation.mode;
  const metricDistance = simulation.bestDistance.toFixed(1);
  const successPercent = Math.round(simulation.lastSuccessRate * 100);
  const championDistance = simulation.champion ? simulation.champion.closestDistance.toFixed(1) : "n/a";
  const framePercent = Math.round((simulation.frame / settings.lifespan) * 100);
  const phaseDescription = describePhase(simulation);

  const toggleSection = (sectionKey) => {
    setExpandedSections((current) => ({
      ...current,
      [sectionKey]: !current[sectionKey],
    }));
  };

  return (
    <div className="app-shell workspace">
      <aside className="workspace__sidebar">
        <section className="control-panel" aria-label="Simulation controls">
          <div className="sidebar-copy">
            <p className="eyebrow">Genetic Learning Playground</p>
            <h1>Shape the experiment.</h1>
            <p className="hero__text">
              Tune the swarm on the left, then watch the route stabilize on the right as leader and
              champion paths begin to agree.
            </p>
          </div>

          <div className="metric-grid">
            <article className="metric-card">
              <span className="metric-card__label">Generation</span>
              <strong>{simulation.generation}</strong>
            </article>
            <article className="metric-card">
              <span className="metric-card__label">Best Distance</span>
              <strong>{metricDistance} px</strong>
            </article>
            <article className="metric-card">
              <span className="metric-card__label">Success Rate</span>
              <strong>{successPercent}%</strong>
            </article>
            <article className="metric-card">
              <span className="metric-card__label">Champion</span>
              <strong>{championDistance} px</strong>
            </article>
          </div>

          {CONTROL_GROUPS.map((group) => (
            <section key={group.key} className="control-section">
              <button
                type="button"
                className="section-toggle"
                aria-expanded={expandedSections[group.key]}
                onClick={() => toggleSection(group.key)}
              >
                <span className="section-heading">
                  <span className="section-heading__title">{group.title}</span>
                  <span className="section-heading__description">{group.description}</span>
                </span>
                <span className="section-toggle__icon">{expandedSections[group.key] ? "Hide" : "Show"}</span>
              </button>

              {expandedSections[group.key] && group.key === "modes" ? (
                <>
                  <div className="mode-switcher" role="tablist" aria-label="Experiment modes">
                    {modeConfigs.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        role="tab"
                        aria-selected={entry.id === settings.modeId}
                        className={entry.id === settings.modeId ? "mode-pill is-active" : "mode-pill"}
                        onClick={() => updateSetting("modeId", entry.id)}
                      >
                        {entry.name}
                      </button>
                    ))}
                  </div>
                  <div className="mode-summary">
                    <span className="mode-summary__label">Current arena</span>
                    <strong>{mode.name}</strong>
                    <p>{mode.blurb}</p>
                  </div>
                </>
              ) : null}

              {expandedSections[group.key] && group.key === "presets" ? (
                <div className="preset-grid">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      className="preset-card"
                      onClick={() => applyPreset(preset.settings)}
                    >
                      <strong>{preset.label}</strong>
                      <span>{preset.description}</span>
                    </button>
                  ))}
                </div>
              ) : null}

              {expandedSections[group.key] && group.controls ? (
                <div className="controls">
                  {group.controls.map((control) => {
                    const displayValue = settings[control.key];
                    return (
                      <label key={control.key} className="control-row">
                        <span className="control-row__top">
                          <span className="control-row__label">{control.label}</span>
                          <span className="control-row__value">{control.formatValue(displayValue)}</span>
                        </span>
                        <span className="control-row__description">{control.description}</span>
                        <input
                          type="range"
                          min={control.min}
                          max={control.max}
                          step={control.step}
                          value={control.getInputValue(settings)}
                          onChange={(event) => updateSetting(control.key, control.parseInputValue(event.target.value))}
                        />
                      </label>
                    );
                  })}
                </div>
              ) : null}

              {expandedSections[group.key] && group.key === "selection" ? (
                <div className="strategy-picker" role="radiogroup" aria-label="Selection strategy">
                  {SELECTION_STRATEGIES.map((strategy) => (
                    <button
                      key={strategy.value}
                      type="button"
                      role="radio"
                      aria-checked={settings.selectionStrategy === strategy.value}
                      className={
                        settings.selectionStrategy === strategy.value
                          ? "strategy-card is-active"
                          : "strategy-card"
                      }
                      onClick={() => updateSetting("selectionStrategy", strategy.value)}
                    >
                      <strong>{strategy.label}</strong>
                      <span>{strategy.description}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </section>
          ))}

          <div className="actions">
            <button type="button" onClick={() => setRunning((value) => !value)}>
              {running ? "Pause" : "Resume"}
            </button>
            <button type="button" className="ghost" onClick={resetSimulation}>
              Reset Population
            </button>
          </div>

          <div className="legend-card">
            <div className="legend-row">
              <span className="legend-swatch legend-swatch--population" />
              <span>Live population</span>
            </div>
            <div className="legend-row">
              <span className="legend-swatch legend-swatch--leader" />
              <span>Current best route</span>
            </div>
            <div className="legend-row">
              <span className="legend-swatch legend-swatch--champion" />
              <span>Best route learned so far</span>
            </div>
          </div>

          <article className="insight-card insight-card--compact">
            <h2>How to read this</h2>
            <p>{phaseDescription}</p>
            <p className="insight-note">{mode.hint}</p>
          </article>
        </section>
      </aside>

      <main className="workspace__main">
        <section className="canvas-stage">
          <div className="canvas-frame">
            <SimulationCanvas simulationRef={simulationRef} />
          </div>
        </section>

        <section className="workspace__details">
          <div className="status-ribbon">
            <div>
              <span className="status-ribbon__label">Mode</span>
              <strong>{mode.name}</strong>
            </div>
            <div>
              <span className="status-ribbon__label">Current frame</span>
              <strong>{simulation.frame}</strong>
            </div>
            <div>
              <span className="status-ribbon__label">Mutation</span>
              <strong>{Math.round(settings.mutationRate * 100)}%</strong>
            </div>
            <div>
              <span className="status-ribbon__label">Selection</span>
              <strong>{settings.selectionStrategy}</strong>
            </div>
            <div>
              <span className="status-ribbon__label">Generation phase</span>
              <strong>{framePercent}% complete</strong>
              <div className="progress-bar" aria-hidden="true">
                <span style={{ width: `${framePercent}%` }} />
              </div>
            </div>
          </div>

          <div className="insights insights--grid">
            <article className="insight-card">
              <h2>Learning history</h2>
              <HistoryChart history={simulation.history} />
            </article>
            <article className="insight-card">
              <h2>What the signals mean</h2>
              <p>
                If the white path improves but success rate stays low, the swarm has promising individuals but
                not enough consistency yet. When success rate rises and the blue trail hugs the white path,
                the population is exploiting a learned strategy rather than searching randomly.
              </p>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
