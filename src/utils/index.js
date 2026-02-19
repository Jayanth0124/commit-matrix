export function processGraphData(calendar) {
  const allDays = calendar.weeks.flatMap(w => w.contributionDays);
  const last30Days = allDays.slice(-30);
  
  // Find max commits and force it to be an even number (minimum 4)
  let maxCommits = Math.max(...last30Days.map(d => d.contributionCount));
  maxCommits = Math.max(4, maxCommits % 2 !== 0 ? maxCommits + 1 : maxCommits);

  const graphWidth = 720;
  const graphHeight = 180;
  
  // Calculate Data Points
  const points = last30Days.map((day, index) => {
    const intensity = day.contributionCount / maxCommits;
    return {
      fullDate: day.date,
      dayNumber: day.date.split('-')[2], // Extracts just the day (e.g., '14')
      commits: day.contributionCount,
      intensity: intensity,
      x: (index / 29) * graphWidth,
      y: graphHeight - (intensity * graphHeight)
    };
  });

  // Calculate Y-Axis Grid Steps (0, 2, 4, 6, 8...)
  const yAxisSteps = [];
  for (let val = 0; val <= maxCommits; val += 2) {
    yAxisSteps.push({
      label: val,
      y: graphHeight - ((val / maxCommits) * graphHeight)
    });
  }

  // Generate Smooth Cubic Bezier Curve
  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const cp1x = p1.x + (p2.x - p1.x) / 2;
    const cp1y = p1.y;
    const cp2x = p1.x + (p2.x - p1.x) / 2;
    const cp2y = p2.y;
    pathD += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }

  return {
    total: calendar.totalContributions,
    points,
    pathD,
    yAxisSteps,
    graphWidth,
    graphHeight
  };
}