"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CompaniesIcon, SearchIcon } from "@/components/icons";
import type { CompanySummary } from "@/lib/types/funding";
import { formatFundingAmount, formatIsoDate } from "@/lib/utils/funding-helpers";

interface CompaniesDirectoryProps {
  companies: readonly CompanySummary[];
}

export function CompaniesDirectory({ companies }: CompaniesDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("all");

  const industries = useMemo(
    () =>
      Array.from(new Set(companies.map((company) => company.industry))).sort(),
    [companies],
  );

  const filteredCompanies = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return companies.filter((company) => {
      if (
        selectedIndustry !== "all" &&
        company.industry !== selectedIndustry
      ) {
        return false;
      }

      if (!query) {
        return true;
      }

      return [
        company.companyName,
        company.companyTagline,
        company.industry,
        company.location,
        company.leadInvestors.join(" "),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [companies, searchQuery, selectedIndustry]);

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
              Companies Covered
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Aggregated startup profiles derived from historical Intellizence
              funding announcements.
            </p>
          </div>
          <span className="self-start rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 tabular-nums sm:self-auto">
            {filteredCompanies.length} of {companies.length} companies
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-8">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search startups, sectors, locations, or investors..."
              aria-label="Search companies"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="sr-only" htmlFor="companies-industry-filter">
              Filter companies by industry
            </label>
            <select
              id="companies-industry-filter"
              value={selectedIndustry}
              onChange={(event) => setSelectedIndustry(event.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none"
            >
              <option value="all">All Industries</option>
              {industries.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredCompanies.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-14 text-center shadow-xs">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <CompaniesIcon className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            No matching companies found
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Adjust your search query or select a different industry filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredCompanies.map((company) => {
            const initials = company.companyName
              .split(" ")
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() ?? "")
              .join("");

            const displayAmount =
              company.totalFundingUsd > 0
                ? formatFundingAmount(company.totalFundingUsd, "USD", true)
                : formatFundingAmount(
                    company.latestFundingAmount,
                    company.latestCurrency,
                    true,
                  );

            return (
              <article
                key={company.companyName}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-100">
                        {initials || "CO"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-semibold text-slate-900">
                          <Link
                            href={`/companies/${company.companySlug}`}
                            title={company.companyName}
                            className="hover:text-indigo-600"
                          >
                            {company.companyName}
                          </Link>
                        </h3>
                        <p
                          className="truncate text-xs text-slate-500"
                          title={company.location}
                        >
                          {company.location}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                      {company.latestFundingType}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {company.companyTagline}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <dl className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-slate-400">Disclosed Funding</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                        {displayAmount}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">Latest Round</dt>
                      <dd className="mt-0.5 font-medium text-slate-700 tabular-nums">
                        {formatIsoDate(company.latestAnnouncedDate)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">Sector</dt>
                      <dd className="mt-0.5 truncate font-medium text-slate-700">
                        {company.industry}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">Tracked Rounds</dt>
                      <dd className="mt-0.5 font-medium text-slate-700 tabular-nums">
                        {company.roundsCount}{" "}
                        {company.roundsCount === 1 ? "round" : "rounds"}
                      </dd>
                    </div>
                  </dl>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
