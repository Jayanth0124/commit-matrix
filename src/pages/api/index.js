import { fetchGitHubData } from '../../api/github';
import { processGraphData } from '../../utils';
import { generateChronosSvg } from '../../components/Graph';

export default async function handler(req, res) {
  // Grab BOTH username and theme from the URL
  const { username, theme = 'royal' } = req.query; 

  if (!username) {
    res.setHeader('Content-Type', 'application/json');
    return res.status(400).json({ error: "Missing ?username= parameter" });
  }

  try {
    const rawCalendar = await fetchGitHubData(username);
    const graphData = processGraphData(rawCalendar);
    
    // Pass the theme string to the generator
    const svg = generateChronosSvg(graphData, theme);

    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=7200, s-maxage=7200, stale-while-revalidate=86400');
    
    return res.status(200).send(svg);
    
  } catch (error) {
    console.error(error);
    res.setHeader('Content-Type', 'image/svg+xml');
    return res.status(500).send(`
      <svg width="850" height="380" viewBox="0 0 850 380" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="850" height="380" rx="12" fill="#0d0d0f" stroke="#ff4444"/>
        <text x="425" y="190" fill="#ff4444" text-anchor="middle" font-family="monospace">Error: ${error.message}</text>
      </svg>
    `);
  }
}