function buildPath(history, width, height, padding, toY) {
  return history
    .map((entry, index) => {
      const x = padding + (index / Math.max(history.length - 1, 1)) * (width - padding * 2);
      return `${index === 0 ? "M" : "L"} ${x} ${toY(entry)}`;
    })
    .join(" ");
}

export default function HistoryChart({ history }) {
  if (history.length === 0) {
    return (
      <div className="chart chart--empty">
        <p>Fitness history appears after the first generation completes.</p>
      </div>
    );
  }

  const width = 320;
  const height = 160;
  const padding = 18;
  const maxDistance = Math.max(...history.map((entry) => entry.bestDistance), 1);
  const successScale = Math.max(...history.map((entry) => entry.successRate), 0.02);
  const chartHeight = height - padding * 2;
  const distancePath = buildPath(
    history,
    width,
    height,
    padding,
    (entry) => height - padding - (1 - entry.bestDistance / maxDistance) * chartHeight,
  );
  const successPath = buildPath(
    history,
    width,
    height,
    padding,
    (entry) => height - padding - (entry.successRate / successScale) * chartHeight,
  );

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Generation history chart">
        <path d={distancePath} className="chart__line chart__line--distance" />
        <path d={successPath} className="chart__line chart__line--success" />
      </svg>
      <div className="chart__legend">
        <span>Best distance</span>
        <span>Success rate</span>
      </div>
    </div>
  );
}
