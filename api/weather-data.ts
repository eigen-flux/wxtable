import type { VercelRequest, VercelResponse } from '@vercel/node';
import { scrapeWeatherData, IMD_OBSERVATIONS_URL } from '../server/services/weatherScraper';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const tableRows = await scrapeWeatherData();
    return res.status(200).json({
      success: true,
      data: tableRows,
      source: IMD_OBSERVATIONS_URL,
    });
  } catch (error: any) {
    console.error('Scraping error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to scrape weather data',
    });
  }
}
