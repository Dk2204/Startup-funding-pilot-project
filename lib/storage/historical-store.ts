import "server-only";

import fs from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import type {
  CompanySummary,
  FundingRecord,
  IntellizenceFundraisingRawRecord,
} from "@/lib/types/funding";
import {
  applyHistoricalCutoffFilter,
  deriveCompanySummaries,
  formatIndustryLabel,
  formatInvestorList,
  formatLocationLabel,
  parseIsoDateUtcDays,
  sanitizeExternalUrl,
} from "@/lib/utils/funding-helpers";

export interface HistoricalDatasetFile {
  lastCollectedAt: string | null;
  sourceEndpoint: string;
  records: IntellizenceFundraisingRawRecord[];
}

export interface HistoricalFundingResult {
  records: FundingRecord[];
  rawRecords: IntellizenceFundraisingRawRecord[];
  lastCollectedAt: string | null;
  error: string | null;
}

const DATA_FILE_PATH = path.join(
  process.cwd(),
  "data",
  "historical-fundraising.json",
);

export function slugifySegment(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildFundingRecordSlug(
  raw: IntellizenceFundraisingRawRecord,
  index = 0,
): string {
  const companyPart = slugifySegment(raw.company?.name || "company");
  const roundPart = slugifySegment(raw.fundingRound || "round");
  const datePart = slugifySegment(raw.announcedDate || "undated");
  const idPart = slugifySegment(raw.id || `rec-${index}`);
  return [companyPart, roundPart, datePart, idPart].filter(Boolean).join("-");
}

export function buildCompanySlug(companyName: string): string {
  return slugifySegment(companyName) || "company";
}

function normalizeRawRecord(
  raw: IntellizenceFundraisingRawRecord,
  index: number,
  latestDateDays: number | null,
): FundingRecord {
  const announcedDate = raw.announcedDate?.trim() || "";
  const recordDays = announcedDate ? parseIsoDateUtcDays(announcedDate) : null;
  const isLatestAnnouncement =
    latestDateDays !== null &&
    recordDays !== null &&
    latestDateDays - recordDays <= 1;

  const companyName = raw.company?.name?.trim() || "Undisclosed Company";
  const leadInvestor = formatInvestorList(raw.leadInvestors);
  const investors = formatInvestorList(raw.investors);

  const valuation =
    raw.valuation !== null &&
    raw.valuation !== undefined &&
    String(raw.valuation).trim() !== "" &&
    String(raw.valuation).trim().toLowerCase() !== "not specified"
      ? `${String(raw.valuation).trim()}${
          raw.valuationCurrency &&
          raw.valuationCurrency.toLowerCase() !== "not specified"
            ? ` ${raw.valuationCurrency}`
            : ""
        }`
      : null;

  return {
    id: raw.id?.trim() || `intellizence-${index}`,
    slug: buildFundingRecordSlug(raw, index),
    companySlug: buildCompanySlug(companyName),
    companyName,
    companyDomain: raw.company?.domain?.trim() || null,
    companyTagline:
      raw.title?.trim() ||
      (raw.company?.domain ? raw.company.domain : "Venture funding announcement"),
    fundingType: raw.fundingRound?.trim() || "Venture - Series Unknown",
    fundingAmount:
      typeof raw.dealAmount === "number" && Number.isFinite(raw.dealAmount)
        ? raw.dealAmount
        : null,
    currency: raw.currency?.trim() || "USD",
    announcedDate,
    industry: formatIndustryLabel(raw.company?.industries),
    location: formatLocationLabel(raw.company?.location),
    leadInvestor: leadInvestor !== "Undisclosed" ? leadInvestor : investors,
    investors,
    valuation,
    sourceUrl: sanitizeExternalUrl(raw.url),
    isLatestAnnouncement,
  };
}

export async function readHistoricalDatasetFile(): Promise<HistoricalDatasetFile> {
  try {
    const content = await fs.readFile(DATA_FILE_PATH, "utf8");
    const parsed = JSON.parse(content) as Partial<HistoricalDatasetFile>;
    return {
      lastCollectedAt:
        typeof parsed.lastCollectedAt === "string"
          ? parsed.lastCollectedAt
          : null,
      sourceEndpoint:
        typeof parsed.sourceEndpoint === "string"
          ? parsed.sourceEndpoint
          : "https://connect.intellizence.com/api/dataset/fundraising",
      records: Array.isArray(parsed.records) ? parsed.records : [],
    };
  } catch {
    return {
      lastCollectedAt: null,
      sourceEndpoint: "https://connect.intellizence.com/api/dataset/fundraising",
      records: [],
    };
  }
}

export async function mergeAndSaveHistoricalRecords(
  incomingRecords: readonly IntellizenceFundraisingRawRecord[],
  collectedAtIso: string,
): Promise<{
  totalStored: number;
  addedCount: number;
  lastCollectedAt: string;
}> {
  const existing = await readHistoricalDatasetFile();
  const byId = new Map<string, IntellizenceFundraisingRawRecord>();

  for (const rec of existing.records) {
    if (rec.id) {
      byId.set(rec.id, rec);
    }
  }

  let addedCount = 0;
  for (const rec of incomingRecords) {
    if (!rec.id) continue;
    if (!byId.has(rec.id)) {
      addedCount += 1;
    }
    byId.set(rec.id, rec);
  }

  const mergedRecords = Array.from(byId.values()).sort((a, b) =>
    (b.announcedDate || "").localeCompare(a.announcedDate || ""),
  );

  const nextFile: HistoricalDatasetFile = {
    lastCollectedAt: collectedAtIso,
    sourceEndpoint: "https://connect.intellizence.com/api/dataset/fundraising",
    records: mergedRecords,
  };

  await fs.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true });
  await fs.writeFile(
    DATA_FILE_PATH,
    `${JSON.stringify(nextFile, null, 2)}\n`,
    "utf8",
  );

  return {
    totalStored: mergedRecords.length,
    addedCount,
    lastCollectedAt: collectedAtIso,
  };
}

/**
 * Reads the persisted historical dataset from disk without making any external API calls.
 */
export const getHistoricalFundingDataset = cache(
  async (): Promise<HistoricalFundingResult> => {
    const file = await readHistoricalDatasetFile();

    if (file.records.length === 0) {
      return {
        records: [],
        rawRecords: [],
        lastCollectedAt: file.lastCollectedAt,
        error:
          "No historical funding records found yet. Run the administrator data collection process to populate the dataset.",
      };
    }

    const { included: filteredRawRecords } = applyHistoricalCutoffFilter(
      file.records,
    );

    let latestDateDays: number | null = null;
    for (const item of filteredRawRecords) {
      if (item.announcedDate) {
        const days = parseIsoDateUtcDays(item.announcedDate);
        if (days !== null && (latestDateDays === null || days > latestDateDays)) {
          latestDateDays = days;
        }
      }
    }

    const records = filteredRawRecords.map((raw, index) =>
      normalizeRawRecord(raw, index, latestDateDays),
    );

    return {
      records,
      rawRecords: filteredRawRecords,
      lastCollectedAt: file.lastCollectedAt,
      error: null,
    };
  },
);

export async function getFundingRecordBySlug(slug: string): Promise<{
  record: FundingRecord;
  raw: IntellizenceFundraisingRawRecord;
  lastCollectedAt: string | null;
} | null> {
  const dataset = await getHistoricalFundingDataset();
  const index = dataset.records.findIndex((item) => item.slug === slug);
  if (index === -1) {
    return null;
  }

  return {
    record: dataset.records[index],
    raw: dataset.rawRecords[index],
    lastCollectedAt: dataset.lastCollectedAt,
  };
}

export async function getCompanyProfileBySlug(slug: string): Promise<{
  company: CompanySummary;
  rounds: FundingRecord[];
  lastCollectedAt: string | null;
} | null> {
  const dataset = await getHistoricalFundingDataset();
  const companies = deriveCompanySummaries(dataset.records);
  const company = companies.find((item) => item.companySlug === slug);
  if (!company) {
    return null;
  }

  const rounds = dataset.records.filter((r) => r.companySlug === slug);
  return {
    company,
    rounds,
    lastCollectedAt: dataset.lastCollectedAt,
  };
}
