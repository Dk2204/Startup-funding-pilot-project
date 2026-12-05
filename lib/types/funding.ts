/**
 * Core domain models for Intellizence Startup Funding Intelligence.
 * Maps the official Intellizence Fundraising Dataset API response
 * (POST https://connect.intellizence.com/api/dataset/fundraising)
 * into clean UI view models.
 */

export type FundingType = string;

export interface IntellizenceCompanyRaw {
  name?: string | null;
  domain?: string | null;
  industries?: string[] | null;
  location?: string | null;
  ticker?: string[] | null;
  stockExchange?: string | null;
  type?: string | null;
}

export interface IntellizenceFundraisingRawRecord {
  id?: string;
  announcedDate?: string | null;
  company?: IntellizenceCompanyRaw | null;
  dealAmount?: number | null;
  currency?: string | null;
  fundingRound?: string | null;
  investors?: string | string[] | null;
  leadInvestors?: string | string[] | null;
  valuation?: string | number | null;
  valuationCurrency?: string | null;
  investmentProceeds?: string | null;
  url?: string | null;
  title?: string | null;
  newsId?: string | null;
  lastModified?: string | null;
  version?: number | null;
}

export interface IntellizenceFundraisingApiResponse {
  code?: number;
  message?: string;
  count?: number;
  dataset?: IntellizenceFundraisingRawRecord[];
  hasMore?: boolean;
  nextId?: string | null;
}

export interface FundingRecord {
  id: string;
  slug: string;
  companySlug: string;
  companyName: string;
  companyDomain: string | null;
  companyTagline: string;
  fundingType: FundingType;
  /** Disclosed funding amount in the record's currency (null when undisclosed). */
  fundingAmount: number | null;
  /** ISO 4217 currency code (e.g., USD, EUR) or "Not specified". */
  currency: string;
  /** ISO 8601 date string (YYYY-MM-DD). */
  announcedDate: string;
  industry: string;
  location: string;
  leadInvestor: string;
  investors: string;
  valuation: string | null;
  sourceUrl: string | null;
  /** True when the record falls in the latest reporting window of the fetched dataset. */
  isLatestAnnouncement: boolean;
}

export interface CompanySummary {
  companySlug: string;
  companyName: string;
  companyTagline: string;
  companyDomain: string | null;
  industry: string;
  location: string;
  latestFundingType: FundingType;
  latestAnnouncedDate: string;
  latestFundingAmount: number | null;
  latestCurrency: string;
  totalFundingUsd: number;
  roundsCount: number;
  leadInvestors: string[];
}

export interface FundingFilterState {
  searchQuery: string;
  fundingType: string;
  industry: string;
  location: string;
}

export interface DashboardKpiSummary {
  totalFundingRecords: number;
  totalFundingAmountUsd: number;
  usdDisclosedCount: number;
  companiesCovered: number;
  latestAnnouncementsCount: number;
  latestAnnouncedDate: string | null;
}

export interface FundingDatasetResult {
  records: FundingRecord[];
  count: number;
  hasMore: boolean;
  httpStatus: number;
  apiCode: number | null;
  error: string | null;
}
