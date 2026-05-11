import type { VercelRequest, VercelResponse } from '@vercel/node';
import axios from 'axios';
import * as cheerio from 'cheerio';

const IMD_OBSERVATIONS_URL = "https://www.imdnagpur.gov.in/pages/observations.php";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const response = await axios.get(IMD_OBSERVATIONS_URL, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      }
    });

    const $ = cheerio.load(response.data);
    
    // Find any table that contains the Vidarbha Region text
    let dataTable: any = null;
    
    // Search for the specific table with more flexibility
    $('table').each((i, table) => {
      const text = $(table).text();
      if (text.includes("Vidarbha Region (Maharashtra)") && text.includes("Station") && text.includes("Temperature")) {
        // Look for the nested data table inside this section
        const nested = $(table).find('table[border="1"]');
        if (nested.length > 0) {
          dataTable = nested;
          return false; // found it
        }
      }
    });

    if (!dataTable) {
      // Fallback: search for any table with border="1" that has weather-like headers
      $('table[border="1"]').each((i, table) => {
        const text = $(table).text();
        if (text.includes("Maximum") && text.includes("Minimum") && text.includes("Relative Humidity")) {
          dataTable = $(table);
          return false;
        }
      });
    }

    if (!dataTable || dataTable.length === 0) {
      throw new Error("Could not find the weather data table on the IMD page.");
    }

    const tableRows: any[] = [];
    dataTable.find('tr').each((ri: number, row: any) => {
      const rowData: any[] = [];
      $(row).find('td').each((ci: number, col: any) => {
        const $col = $(col);
        rowData.push({
          text: $col.text().trim().replace(/\s+/g, ' '),
          colspan: parseInt($col.attr('colspan') || '1'),
          rowspan: parseInt($col.attr('rowspan') || '1'),
          bgcolor: $col.attr('bgcolor') || $(row).attr('bgcolor') || "",
          align: $col.attr('align') || "left"
        });
      });
      if (rowData.length > 0) {
        tableRows.push(rowData);
      }
    });

    return res.status(200).json({
      success: true,
      data: tableRows,
      source: IMD_OBSERVATIONS_URL,
    });
  } catch (error: any) {
    console.error('Vercel API Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to scrape weather data',
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
