import "server-only";

import { cache } from "react";
import type {
  FundingDatasetResult,
  FundingRecord,
  IntellizenceFundraisingApiResponse,
  IntellizenceFundraisingRawRecord,
} from "@/lib/types/funding";
import {
  buildCompanySlug,
  buildFundingRecordSlug,
} from "@/lib/storage/historical-store";
import {
  formatIndustryLabel,
  formatInvestorList,
  formatLocationLabel,
  parseIsoDateUtcDays,
  sanitizeExternalUrl,
} from "@/lib/utils/funding-helpers";

const INTELLIZENCE_FUNDRAISING_ENDPOINT =
  "https://connect.intellizence.com/api/dataset/fundraising";

const DEFAULT_RECORD_LIMIT = 100;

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

/**
 * Fetches live historical startup funding records from the official Intellizence
 * Fundraising Dataset API on the server side only.
 *
 * Uses React cache() to deduplicate requests within a single render pass.
 */
export const fetchIntellizenceFundingDataset = cache(
  async (limit = DEFAULT_RECORD_LIMIT): Promise<FundingDatasetResult> => {
    const apiKey = process.env.INTELLIZENCE_API_KEY?.trim();

    if (!apiKey) {
      return {
        records: [],
        count: 0,
        hasMore: false,
        httpStatus: 0,
        apiCode: null,
        error:
          "Server configuration missing: INTELLIZENCE_API_KEY was not found in the root environment.",
      };
    }

    try {
      const response = await fetch(INTELLIZENCE_FUNDRAISING_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({
          dateType: "ANNOUNCED",
          limit,
        }),
        cache: "no-store",
      });

      if (!response.ok) {
        return {
          records: [],
          count: 0,
          hasMore: false,
          httpStatus: response.status,
          apiCode: null,
          error: `Intellizence API returned HTTP ${response.status}. Please verify your API key and endpoint configuration.`,
        };
      }

      const payload =
        (await response.json()) as IntellizenceFundraisingApiResponse;

      if (payload.code !== 200 || !Array.isArray(payload.dataset)) {
        return {
          records: [],
          count: 0,
          hasMore: false,
          httpStatus: response.status,
          apiCode: typeof payload.code === "number" ? payload.code : null,
          error:
            payload.message?.trim() ||
            "Intellizence API returned an unexpected response payload.",
        };
      }

      let latestDateDays: number | null = null;
      for (const item of payload.dataset) {
        if (item.announcedDate) {
          const days = parseIsoDateUtcDays(item.announcedDate);
          if (days !== null && (latestDateDays === null || days > latestDateDays)) {
            latestDateDays = days;
          }
        }
      }

      const records = payload.dataset.map((raw, index) =>
        normalizeRawRecord(raw, index, latestDateDays),
      );

      return {
        records,
        count: typeof payload.count === "number" ? payload.count : records.length,
        hasMore: Boolean(payload.hasMore),
        httpStatus: response.status,
        apiCode: payload.code,
        error: null,
      };
    } catch {
      return {
        records: [],
        count: 0,
        hasMore: false,
        httpStatus: 0,
        apiCode: null,
        error:
          "Unable to reach the Intellizence Fundraising API. Check network connectivity and try again.",
      };
    }
  },
);
