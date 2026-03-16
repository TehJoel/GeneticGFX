import { useEffect, useRef, useState } from "react";
import { DEFAULT_SETTINGS, SIMULATION_STEP_MS, UI_SYNC_MS } from "../appConfig.js";
import { createSimulationState, setRenderAlpha, stepSimulation } from "../simulation/engine.js";

const STORAGE_KEY = "genetic-gfx:settings";

function loadPersistedSettings(initialSettings) {
  if (typeof window === "undefined") {
    return initialSettings;
  }

  const rawValue = window.localStorage.getItem(STORAGE_KEY);
  if (!rawValue) {
    return initialSettings;
  }

  try {
    return { ...initialSettings, ...JSON.parse(rawValue) };
  } catch {
    return initialSettings;
  }
}

export function useSimulationEngine(initialSettings = DEFAULT_SETTINGS) {
  const [settings, setSettings] = useState(() => loadPersistedSettings(initialSettings));
  const [running, setRunning] = useState(true);
  const [, setRevision] = useState(0);
  const simulationRef = useRef(createSimulationState(loadPersistedSettings(initialSettings)));

  useEffect(() => {
    simulationRef.current = createSimulationState(settings);
    setRevision((value) => value + 1);
  }, [settings]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    let animationFrameId = 0;
    let lastTimestamp = 0;
    let lastUiSync = 0;
    let accumulator = 0;

    const loop = (timestamp) => {
      if (!lastTimestamp) {
        lastTimestamp = timestamp;
      }

      const delta = Math.min(timestamp - lastTimestamp, 32);
      lastTimestamp = timestamp;

      if (running) {
        accumulator += delta;

        while (accumulator >= SIMULATION_STEP_MS) {
          stepSimulation(simulationRef.current);
          accumulator -= SIMULATION_STEP_MS;
        }

        setRenderAlpha(simulationRef.current, accumulator / SIMULATION_STEP_MS);

        if (timestamp - lastUiSync >= UI_SYNC_MS) {
          lastUiSync = timestamp;
          setRevision((value) => value + 1);
        }
      } else {
        setRenderAlpha(simulationRef.current, 0);
      }

      animationFrameId = window.requestAnimationFrame(loop);
    };

    animationFrameId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [running]);

  const updateSetting = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const applyPreset = (presetSettings) => {
    setSettings((current) => ({ ...current, ...presetSettings }));
  };

  const resetSimulation = () => {
    simulationRef.current = createSimulationState(settings);
    setRevision((value) => value + 1);
  };

  return {
    settings,
    running,
    setRunning,
    simulation: simulationRef.current,
    simulationRef,
    updateSetting,
    applyPreset,
    resetSimulation,
  };
}
