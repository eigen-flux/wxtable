# WxTable — Vidarbha Weather Observations

WxTable is a production-ready web application designed to scrape, visualize, and share high-fidelity weather observation reports for the Vidarbha region (Maharashtra), sourced directly from IMD Nagpur.

## Features

- **Live Data Scraping**: Real-time extraction of weather observations from IMD Nagpur.
- **High-Fidelity Visualization**: Modern, responsive table view with dark mode support.
- **Flexible Export**: Generate reports in multiple formats including JPEG, PNG, Markdown, and TSV.
- **WhatsApp Integration**: Seamlessly share images or text reports directly to WhatsApp.
- **Selective Mode**: Customize which weather parameters (Temperature, Humidity, Rainfall) to include in your reports.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion
- **Backend**: Vercel Serverless Functions (Node.js)
- **Scraping**: Axios & Cheerio
- **Export**: html-to-image

## Run Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Run the development server**:
   ```bash
   npm run dev
   ```
3. **Build for production**:
   ```bash
   npm run build
   ```

## Deployment

The app is optimized for deployment on **Vercel**. Simply connect your GitHub repository and Vercel will automatically handle the build and serverless function deployment.

---
*Data Source: [IMD Nagpur Observations](https://www.imdnagpur.gov.in/pages/observations.php)*
