import type {
  CompanySummary,
  DashboardKpiSummary,
  FundingFilterState,
  FundingRecord,
} from "@/lib/types/funding";

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const ACRONYMS = new Set(["it", "ai", "ml", "iot", "b2b", "b2c", "saas", "hr"]);

function isValidIsoCurrency(currency: string): boolean {
  return /^[A-Z]{3}$/.test(currency.trim().toUpperCase());
}

/**
 * Formats funding amounts concisely using the record's currency code
 * (e.g., $52M, EUR 14.5M). Falls back cleanly when undisclosed.
 */
export function formatFundingAmount(
  amount: number | null,
  currency = "USD",
  compact = false,
): string {
  if (amount === null || !Number.isFinite(amount) || amount <= 0) {
    return "Undisclosed";
  }

  const normalizedCurrency = currency.trim().toUpperCase();
  const validCurrency = isValidIsoCurrency(normalizedCurrency)
    ? normalizedCurrency
    : "USD";
  const prefix =
    validCurrency === "USD"
      ? "$"
      : validCurrency === "EUR"
        ? "€"
        : validCurrency === "GBP"
          ? "£"
          : `${validCurrency} `;

  if (compact) {
    if (amount >= 1_000_000_000) {
      return `${prefix}${(amount / 1_000_000_000).toFixed(2)}B`;
    }
    if (amount >= 1_000_000) {
      const millions = amount / 1_000_000;
      return `${prefix}${millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1)}M`;
    }
    if (amount >= 1_000) {
      return `${prefix}${Math.round(amount / 1_000)}K`;
    }
  }

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: validCurrency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${prefix}${amount.toLocaleString("en-US")}`;
  }
}

/**
 * Deterministically formats an ISO YYYY-MM-DD date string without timezone drift
 * or runtime clock calls, ensuring identical SSR and client hydration output.
 */
export function formatIsoDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    return isoDate || "Unknown";
  }

  const year = match[1];
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthLabel = MONTHS_SHORT[monthIndex];

  if (!monthLabel || Number.isNaN(day)) {
    return isoDate;
  }

  return `${monthLabel} ${day}, ${year}`;
}

export function formatIndustryLabel(
  industries: readonly string[] | null | undefined,
): string {
  if (!industries || industries.length === 0) {
    return "Uncategorized";
  }

  const primary = industries[0]?.trim();
  if (!primary) {
    return "Uncategorized";
  }

  return primary
    .split(/(\s+|-|\/)/)
    .map((part) => {
      if (!part || /^(\s+|-|\/)$/.test(part)) {
        return part;
      }
      const lower = part.toLowerCase();
      if (ACRONYMS.has(lower)) {
        return lower.toUpperCase();
      }
      if (lower === "&") {
        return "&";
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join("");
}

/**
 * Deduplicates consecutive repeated segments in Intellizence location strings
 * (e.g., "Dubai,Dubai,United Arab Emirates" -> "Dubai, United Arab Emirates").
 */
export function formatLocationLabel(rawLocation: string | null | undefined): string {
  if (!rawLocation || !rawLocation.trim()) {
    return "Undisclosed";
  }

  const segments = rawLocation
    .split(",")
    .map((segment) => segment.trim())
    .filter(Boolean);

  const deduped: string[] = [];
  for (const segment of segments) {
    if (
      deduped.length === 0 ||
      deduped[deduped.length - 1].toLowerCase() !== segment.toLowerCase()
    ) {
      deduped.push(segment);
    }
  }

  return deduped.join(", ") || "Undisclosed";
}

export function formatInvestorList(
  value: string | readonly string[] | null | undefined,
): string {
  if (!value) {
    return "Undisclosed";
  }

  if (Array.isArray(value)) {
    const cleaned = value.map((item) => item.trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned.join(", ") : "Undisclosed";
  }

  const text = String(value).trim();
  return text || "Undisclosed";
}

export function sanitizeExternalUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== "string") {
    return null;
  }

  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const HISTORICAL_CUTOFF_DATE = "2026-11-30";

export interface HistoricalCutoffResult<T extends { announcedDate?: string | null }> {
  included: T[];
  excludedAfterCutoffCount: number;
  excludedInvalidDateCount: number;
}

/**
 * Central historical dataset cutoff filter.
 * Includes only records with a valid ISO YYYY-MM-DD announcedDate on or before 2026-11-30.
 */
export function applyHistoricalCutoffFilter<
  T extends { announcedDate?: string | null },
>(records: readonly T[]): HistoricalCutoffResult<T> {
  const cutoffDays = parseIsoDateUtcDays(HISTORICAL_CUTOFF_DATE);
  const included: T[] = [];
  let excludedAfterCutoffCount = 0;
  let excludedInvalidDateCount = 0;

  for (const record of records) {
    const rawDate = record.announcedDate?.trim() || "";
    const recordDays = rawDate ? parseIsoDateUtcDays(rawDate) : null;

    if (recordDays === null || cutoffDays === null) {
      excludedInvalidDateCount += 1;
      continue;
    }

    if (recordDays > cutoffDays) {
      excludedAfterCutoffCount += 1;
      continue;
    }

    included.push(record);
  }

  return {
    included,
    excludedAfterCutoffCount,
    excludedInvalidDateCount,
  };
}

export function parseIsoDateUtcDays(isoDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    return null;
  }

  const ms = Date.UTC(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  );
  return Math.floor(ms / 86_400_000);
}

export function computeKpiSummary(
  records: readonly FundingRecord[],
): DashboardKpiSummary {
  const uniqueCompanies = new Set<string>();
  let totalFundingAmountUsd = 0;
  let usdDisclosedCount = 0;
  let latestAnnouncementsCount = 0;
  let latestAnnouncedDate: string | null = null;

  for (const record of records) {
    uniqueCompanies.add(record.companyName);
    if (
      record.fundingAmount !== null &&
      record.fundingAmount > 0 &&
      record.currency.toUpperCase() === "USD"
    ) {
      totalFundingAmountUsd += record.fundingAmount;
      usdDisclosedCount += 1;
    }
    if (record.isLatestAnnouncement) {
      latestAnnouncementsCount += 1;
    }
    if (
      record.announcedDate &&
      (latestAnnouncedDate === null ||
        record.announcedDate > latestAnnouncedDate)
    ) {
      latestAnnouncedDate = record.announcedDate;
    }
  }

  return {
    totalFundingRecords: records.length,
    totalFundingAmountUsd,
    usdDisclosedCount,
    companiesCovered: uniqueCompanies.size,
    latestAnnouncementsCount,
    latestAnnouncedDate,
  };
}

export function extractFilterOptions(records: readonly FundingRecord[]): {
  fundingTypes: string[];
  industries: string[];
  locations: string[];
} {
  const fundingTypes = new Set<string>();
  const industries = new Set<string>();
  const locations = new Set<string>();

  for (const record of records) {
    fundingTypes.add(record.fundingType);
    industries.add(record.industry);
    locations.add(record.location);
  }

  return {
    fundingTypes: Array.from(fundingTypes).sort(),
    industries: Array.from(industries).sort(),
    locations: Array.from(locations).sort(),
  };
}

export function filterFundingRecords(
  records: readonly FundingRecord[],
  filters: FundingFilterState,
): FundingRecord[] {
  const normalizedQuery = filters.searchQuery.trim().toLowerCase();

  return records.filter((record) => {
    if (
      filters.fundingType !== "all" &&
      record.fundingType !== filters.fundingType
    ) {
      return false;
    }

    if (filters.industry !== "all" && record.industry !== filters.industry) {
      return false;
    }

    if (filters.location !== "all" && record.location !== filters.location) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchableText = [
      record.companyName,
      record.companyTagline,
      record.fundingType,
      record.industry,
      record.location,
      record.leadInvestor,
      record.investors,
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

export function deriveCompanySummaries(
  records: readonly FundingRecord[],
): CompanySummary[] {
  const byCompany = new Map<string, CompanySummary>();

  const sortedByDateDesc = [...records].sort((a, b) =>
    b.announcedDate.localeCompare(a.announcedDate),
  );

  for (const record of sortedByDateDesc) {
    const existing = byCompany.get(record.companyName);
    const usdAmount =
      record.currency.toUpperCase() === "USD" && record.fundingAmount !== null
        ? record.fundingAmount
        : 0;

    if (!existing) {
      byCompany.set(record.companyName, {
        companySlug: record.companySlug,
        companyName: record.companyName,
        companyTagline: record.companyTagline,
        companyDomain: record.companyDomain,
        industry: record.industry,
        location: record.location,
        latestFundingType: record.fundingType,
        latestAnnouncedDate: record.announcedDate,
        latestFundingAmount: record.fundingAmount,
        latestCurrency: record.currency,
        totalFundingUsd: usdAmount,
        roundsCount: 1,
        leadInvestors: [record.leadInvestor],
      });
      continue;
    }

    existing.totalFundingUsd += usdAmount;
    existing.roundsCount += 1;
    if (
      record.leadInvestor !== "Undisclosed" &&
      !existing.leadInvestors.includes(record.leadInvestor)
    ) {
      existing.leadInvestors.push(record.leadInvestor);
    }
  }

  return Array.from(byCompany.values()).sort(
    (a, b) =>
      b.totalFundingUsd - a.totalFundingUsd ||
      b.latestAnnouncedDate.localeCompare(a.latestAnnouncedDate),
  );
}
