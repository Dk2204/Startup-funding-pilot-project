import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

const ENDPOINT = "https://connect.intellizence.com/api/dataset/fundraising";
const DATA_FILE_PATH = path.join(
  process.cwd(),
  "data",
  "historical-fundraising.json",
);

function loadApiKeyFromEnvLocal() {
  if (process.env.INTELLIZENCE_API_KEY?.trim()) {
    return process.env.INTELLIZENCE_API_KEY.trim();
  }

  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    throw new Error("Root .env.local file not found.");
  }

  const content = fs.readFileSync(envPath, "utf8");
  const match = content.match(/^INTELLIZENCE_API_KEY=(.+)$/m);
  if (!match) {
    throw new Error("INTELLIZENCE_API_KEY not found in .env.local.");
  }

  return match[1].trim().replace(/^['"]|['"]$/g, "");
}

async function runCollection() {
  const apiKey = loadApiKeyFromEnvLocal();

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      dateType: "ANNOUNCED",
      limit: 100,
    }),
  });

  if (!response.ok) {
    throw new Error(`Intellizence API returned HTTP ${response.status}`);
  }

  const payload = await response.json();
  if (payload.code !== 200 || !Array.isArray(payload.dataset)) {
    throw new Error(
      payload.message || `Unexpected API response code: ${payload.code}`,
    );
  }

  let existingRecords = [];
  try {
    const existingText = await fsp.readFile(DATA_FILE_PATH, "utf8");
    const parsed = JSON.parse(existingText);
    if (Array.isArray(parsed.records)) {
      existingRecords = parsed.records;
    }
  } catch {
    // First collection run
  }

  const byId = new Map();
  for (const rec of existingRecords) {
    if (rec?.id) byId.set(rec.id, rec);
  }

  let addedCount = 0;
  for (const rec of payload.dataset) {
    if (!rec?.id) continue;
    if (!byId.has(rec.id)) addedCount += 1;
    byId.set(rec.id, rec);
  }

  const mergedRecords = Array.from(byId.values()).sort((a, b) =>
    String(b.announcedDate || "").localeCompare(String(a.announcedDate || "")),
  );

  const output = {
    lastCollectedAt: new Date().toISOString(),
    sourceEndpoint: ENDPOINT,
    records: mergedRecords,
  };

  await fsp.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true });
  await fsp.writeFile(
    DATA_FILE_PATH,
    `${JSON.stringify(output, null, 2)}\n`,
    "utf8",
  );

  console.log(
    JSON.stringify(
      {
        httpStatus: response.status,
        apiCode: payload.code,
        fetchedCount: payload.dataset.length,
        addedCount,
        totalStored: mergedRecords.length,
        lastCollectedAt: output.lastCollectedAt,
      },
      null,
      2,
    ),
  );
}

runCollection().catch((err) => {
  console.error("Collection failed:", err.message);
  process.exit(1);
});
