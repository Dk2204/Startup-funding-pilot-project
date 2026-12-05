"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CloseIcon, FilterIcon, SearchIcon } from "@/components/icons";
import type { FundingFilterState, FundingRecord } from "@/lib/types/funding";
import {
  extractFilterOptions,
  filterFundingRecords,
  formatFundingAmount,
  formatIsoDate,
} from "@/lib/utils/funding-helpers";

interface FundingRecordsExplorerProps {
  records: readonly FundingRecord[];
  title?: string;
  subtitle?: string;
}

const DEFAULT_FILTERS: FundingFilterState = {
  searchQuery: "",
  fundingType: "all",
  industry: "all",
  location: "all",
};

const FUNDING_TYPE_BADGE_STYLES: Record<string, string> = {
  Angel: "bg-slate-100 text-slate-700 ring-slate-200",
  "Pre-Seed": "bg-slate-100 text-slate-700 ring-slate-200",
  Seed: "bg-sky-50 text-sky-700 ring-sky-200",
  "Post-Seed / Pre-Series A": "bg-cyan-50 text-cyan-700 ring-cyan-200",
  "Series A": "bg-indigo-50 text-indigo-700 ring-indigo-200",
  "Series B": "bg-violet-50 text-violet-700 ring-violet-200",
  "Series C": "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "Series D": "bg-teal-50 text-teal-700 ring-teal-200",
  "Series D+": "bg-teal-50 text-teal-700 ring-teal-200",
  "Debt Financing": "bg-amber-50 text-amber-800 ring-amber-200",
  "Venture Debt": "bg-amber-50 text-amber-800 ring-amber-200",
  "Private Equity": "bg-rose-50 text-rose-700 ring-rose-200",
  "Growth Equity": "bg-rose-50 text-rose-700 ring-rose-200",
  "Corporate Round": "bg-blue-50 text-blue-700 ring-blue-200",
  "Secondary Offering": "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200",
};

export function FundingRecordsExplorer({
  records,
  title = "Funding Records",
  subtitle = "Filter by stage, sector, geography, or search across companies and investors.",
}: FundingRecordsExplorerProps) {
  const [filters, setFilters] = useState<FundingFilterState>(DEFAULT_FILTERS);
  const [selectedRecord, setSelectedRecord] = useState<FundingRecord | null>(
    null,
  );

  const filterOptions = useMemo(() => extractFilterOptions(records), [records]);

  const filteredRecords = useMemo(
    () => filterFundingRecords(records, filters),
    [records, filters],
  );

  const hasActiveFilters =
    filters.searchQuery.trim().length > 0 ||
    filters.fundingType !== "all" ||
    filters.industry !== "all" ||
    filters.location !== "all";

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white shadow-xs">
      {/* Header + Search + Filters */}
      <div className="border-b border-slate-200/80 p-5 sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              {subtitle}
            </p>
          </div>
          <div className="mt-2 flex items-center gap-2 sm:mt-0">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 tabular-nums">
              Showing {filteredRecords.length} of {records.length} records
            </span>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={filters.searchQuery}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  searchQuery: event.target.value,
                }))
              }
              placeholder="Search company, industry, location, or investor..."
              aria-label="Search funding records"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="sr-only" htmlFor="filter-funding-type">
              Filter by Funding Type
            </label>
            <select
              id="filter-funding-type"
              value={filters.fundingType}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  fundingType: event.target.value,
                }))
              }
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none"
            >
              <option value="all">All Funding Types</option>
              {filterOptions.fundingTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="sr-only" htmlFor="filter-industry">
              Filter by Industry
            </label>
            <select
              id="filter-industry"
              value={filters.industry}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  industry: event.target.value,
                }))
              }
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none"
            >
              <option value="all">All Industries</option>
              {filterOptions.industries.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <label className="sr-only" htmlFor="filter-location">
              Filter by Location
            </label>
            <select
              id="filter-location"
              value={filters.location}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  location: event.target.value,
                }))
              }
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none"
            >
              <option value="all">All Locations</option>
              {filterOptions.locations.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Responsive Table */}
      {filteredRecords.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <FilterIcon className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            No funding records match your filters
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Try clearing one or more active filters or searching with a broader
            company, sector, or city name.
          </p>
          <button
            type="button"
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="mt-4 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th scope="col" className="px-6 py-3.5">
                  Company Name
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Funding Type
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">
                  Funding Amount
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Announced Date
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Industry
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Location
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredRecords.map((record) => {
                const badgeStyle =
                  FUNDING_TYPE_BADGE_STYLES[record.fundingType] ??
                  "bg-slate-100 text-slate-700 ring-slate-200";

                const initials = record.companyName
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase() ?? "")
                  .join("");

                return (
                  <tr
                    key={record.id}
                    onClick={() => setSelectedRecord(record)}
                    className="cursor-pointer transition-colors hover:bg-slate-50/90"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-700">
                          {initials || "CO"}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 font-medium text-slate-900">
                            <span>{record.companyName}</span>
                            {record.isLatestAnnouncement ? (
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                                New
                              </span>
                            ) : null}
                          </div>
                          <div className="max-w-xs truncate text-xs text-slate-500">
                            {record.companyTagline}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${badgeStyle}`}
                      >
                        {record.fundingType}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatFundingAmount(
                        record.fundingAmount,
                        record.currency,
                        true,
                      )}
                    </td>
                    <td className="px-4 py-4 text-slate-600 tabular-nums whitespace-nowrap">
                      {formatIsoDate(record.announcedDate)}
                    </td>
                    <td className="px-4 py-4 text-slate-700 whitespace-nowrap">
                      {record.industry}
                    </td>
                    <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                      {record.location}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Record inspection modal */}
      {selectedRecord ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="record-detail-title"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200">
                  {selectedRecord.fundingType}
                </span>
                <h3
                  id="record-detail-title"
                  className="mt-2 text-lg font-semibold text-slate-900"
                >
                  {selectedRecord.companyName}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedRecord.companyTagline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close funding record details"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Funding Amount
                </dt>
                <dd className="mt-1 font-semibold text-slate-900 tabular-nums">
                  {formatFundingAmount(
                    selectedRecord.fundingAmount,
                    selectedRecord.currency,
                    false,
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Announced Date
                </dt>
                <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                  {formatIsoDate(selectedRecord.announcedDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Industry</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {selectedRecord.industry}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Location</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {selectedRecord.location}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs font-medium text-slate-500">
                  Investors / Lead Investors
                </dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {selectedRecord.leadInvestor}
                </dd>
              </div>
              {selectedRecord.valuation ? (
                <div className="col-span-2">
                  <dt className="text-xs font-medium text-slate-500">
                    Reported Valuation
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {selectedRecord.valuation}
                  </dd>
                </div>
              ) : null}
            </dl>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>Record ID {selectedRecord.id}</span>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/funding-records/${selectedRecord.slug}`}
                  className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  View Full Page
                </Link>
                {selectedRecord.sourceUrl ? (
                  <a
                    href={selectedRecord.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Source Article
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
