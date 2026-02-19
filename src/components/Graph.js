import { themes } from '../themes';

export function generateChronosSvg(data, themeName = 'royal') {
  const { total, points, pathD, yAxisSteps, graphWidth, graphHeight } = data;
  
  // Fallback to royal if an invalid theme is typed
  const theme = themes[themeName] || themes.royal;

  // 1. Generate Y-Axis Labels & Horizontal Grid Lines
  const yGrid = yAxisSteps.map(step => `
    <text x="-15" y="${step.y + 3}" text-anchor="end" class="mono-text" font-size="10">${step.label}</text>
    <line x1="0" y1="${step.y}" x2="${graphWidth}" y2="${step.y}" stroke="${theme.accent}" stroke-width="1" stroke-dasharray="2 6" opacity="0.15" />
  `).join('');

  // 2. Generate X-Axis Labels & Vertical Tick Marks
  const xGrid = points.map((p) => {
    return `
      <line x1="${p.x}" y1="${graphHeight}" x2="${p.x}" y2="${graphHeight + 5}" stroke="${theme.accent}" stroke-width="1" opacity="0.3" />
      <text x="${p.x}" y="${graphHeight + 20}" text-anchor="middle" class="mono-text" font-size="9">${p.dayNumber}</text>
    `;
  }).join('');

  // 3. Generate the "Precision Nodes"
  const nodes = points.map(p => {
    if (p.commits === 0) {
      return `<circle cx="${p.x}" cy="${p.y}" r="2" fill="#333333" />`;
    }
    const glowColor = p.intensity > 0.7 ? theme.textMain : theme.accent;
    return `
      <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="${theme.bgEnd}" stroke="${glowColor}" stroke-width="1.5" opacity="0.8"/>
      <circle cx="${p.x}" cy="${p.y}" r="2" fill="${glowColor}" filter="url(#glow)"/>
    `;
  }).join('');

  return `
    <svg width="850" height="380" viewBox="0 0 850 380" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bg-grad" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stop-color="${theme.bgStart}"/>
          <stop offset="100%" stop-color="${theme.bgEnd}"/>
        </radialGradient>

        <linearGradient id="aura-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${theme.accent}" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="${theme.accent}" stop-opacity="0.0"/>
        </linearGradient>

        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <style>
        .serif-text { font-family: "Georgia", "Times New Roman", serif; fill: ${theme.textMain}; }
        .accent-text { font-family: "Georgia", "Times New Roman", serif; fill: ${theme.accent}; }
        .mono-text { font-family: "Courier New", monospace; fill: ${theme.textMuted}; letter-spacing: 1px;}
        .glass-panel { fill: ${theme.glass}; stroke: ${theme.accent}; stroke-opacity: 0.2; stroke-width: 1px; }
      </style>

      <rect width="850" height="380" fill="url(#bg-grad)" />
      <rect x="20" y="20" width="810" height="340" rx="12" class="glass-panel" />

      <text x="50" y="60" class="accent-text" font-size="12" letter-spacing="4">CONTRIBUTION MATRIX</text>
      <text x="50" y="90" class="serif-text" font-size="28">${total} Total Commits</text>
      
      <circle cx="670" cy="55" r="3" fill="${theme.accent}" filter="url(#glow)"/>
      <text x="685" y="58" class="mono-text" font-size="9" letter-spacing="1">ACTIVITY DETECTED</text>

      <g transform="translate(65, 130)">
        ${yGrid}
        ${xGrid}

        <path d="${pathD} L ${graphWidth} ${graphHeight} L 0 ${graphHeight} Z" fill="url(#aura-grad)" />
        <path d="${pathD}" fill="none" stroke="${theme.accent}" stroke-width="2.5" filter="url(#glow)" />
        <path d="${pathD}" fill="none" stroke="${theme.textMain}" stroke-width="1" opacity="0.6" />

        ${nodes}

        <text x="-40" y="${graphHeight / 2}" transform="rotate(-90 -40 ${graphHeight / 2})" text-anchor="middle" class="mono-text" font-size="10" fill="#666666" letter-spacing="3">COMMITS</text>
        <text x="${graphWidth / 2}" y="${graphHeight + 45}" text-anchor="middle" class="mono-text" font-size="10" fill="#666666" letter-spacing="3">DAYS (LAST 30)</text>
      </g>
    </svg>
  `;
}