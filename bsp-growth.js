// filename: bsp-growth.js
// Run with: node bsp-growth.js   (Node ≥20 recommended)

/* -------------------------------------------------
   Prerequisites
   -------------------------------------------------
   1. Install the dependencies:
        npm init -y
        npm i node-fetch@2          // or `import fetch from "node-fetch"` if using ESM
   2. The NUKU‑API is public – no auth token is required for basic endpoints.
   ------------------------------------------------- */

import fetch from "node-fetch"; // CommonJS: const fetch = require("node-fetch");

// ---------- CONFIG ----------
const SYMBOL = "BSP"; // PNGX ticker for BSP Financial Group
const ENDPOINT = `https://nuku.zeabur.app/api/v2/stocks/${SYMBOL}/prices`;

// Pick a date range – here we ask for the last 30 days.
// The API accepts ISO‑style dates "YYYY‑MM‑DD".
const TODAY = new Date();
const THIRTY_DAYS_AGO = new Date(TODAY);
THIRTY_DAYS_AGO.setDate(TODAY.getDate() - 30);

const start = THIRTY_DAYS_AGO.toISOString().split("T")[0]; // "YYYY‑MM‑DD"
const end = TODAY.toISOString().split("T")[0];

// ---------- MAIN ----------
(async () => {
  try {
    // Query: ?start=2025-01-01&end=2025-01-31  (adjust as needed)
    const url = `${ENDPOINT}?start=${start}&end=${end}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`API error ${resp.status}`);

    const data = await resp.json(); // expected shape: { prices: [{date, close, …}, …] }
    const prices = data.prices || [];

    if (prices.length < 2) {
      console.log("⚠️  Not enough price points returned.");
      return;
    }

    // Sort by date just in case the API returns them reversed
    const sorted = prices.sort((a, b) => new Date(a.date) - new Date(b.date));

    const firstClose = parseFloat(sorted[0].close);
    const lastClose = parseFloat(sorted.at(-1).close);

    const growthPct = ((lastClose - firstClose) / firstClose) * 100;

    console.log(`📅 Date range: ${sorted[0].date} → ${sorted.at(-1).date}`);
    console.log(`💲 First close : ${firstClose.toFixed(2)}`);
    console.log(`💲 Last  close  : ${lastClose.toFixed(2)}`);
    console.log(`📈 Growth       : ${growthPct.toFixed(2)} %`);
  } catch (err) {
    console.error("❌  Failed:", err);
  }
})();

// 4️⃣ Execute
// node bsp-growth.js
