import Link from "next/link";
import { Suspense } from "react";
import {
  ApiErrorNotice,
  DashboardLoadingSkeleton,
} from "@/components/dashboard-feedback";
import { FundingRecordsExplorer } from "@/components/funding-records-explorer";
import { TrendUpIcon } from "@/components/icons";
import { KpiCards } from "@/components/kpi-cards";
import { getHistoricalFundingDataset } from "@/lib/storage/historical-store";
import {
  computeKpiSummary,
  formatFundingAmount,
  formatIsoDate,
} from "@/lib/utils/funding-helpers";

async function OverviewContent() {
  const result = await getHistoricalFundingDataset();

  if (result.error) {
    return <ApiErrorNotice message={result.error} />;
  }

  const records = result.records;
  const summary = computeKpiSummary(records);

  const sectorTotals = new Map<string, number>();
  for (const record of records) {
    if (
      record.fundingAmount !== null &&
      record.fundingAmount > 0 &&
      record.currency.toUpperCase() === "USD"
    ) {
      sectorTotals.set(
        record.industry,
        (sectorTotals.get(record.industry) ?? 0) + record.fundingAmount,
      );
    }
  }

  const topSectors = Array.from(sectorTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  return (
    <>
      {result.lastCollectedAt ? (
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs text-slate-600 shadow-xs">
          <span>
            Displaying{" "}
            <strong className="font-semibold text-slate-900">
              stored historical data
            </strong>{" "}
            (no live API calls on page load)
          </span>
          <span className="font-medium text-slate-700 tabular-nums">
            Last collected: {formatIsoDate(result.lastCollectedAt.slice(0, 10))}
          </span>
        </div>
      ) : null}

      {/* KPI Cards */}
      <KpiCards summary={summary} />

      {/* Sector Capital Concentration Strip */}
      {topSectors.length > 0 ? (
        <section
          aria-label="Top funded sectors"
          className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendUpIcon className="h-4 w-4 text-indigo-600" />
              <h3 className="text-sm font-semibold text-slate-900">
                Leading Sectors by USD Capital Volume
              </h3>
            </div>
            <span className="text-xs text-slate-400">
              Historical snapshot breakdown
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {topSectors.map(([industry, totalUsd]) => {
              const share =
                summary.totalFundingAmountUsd > 0
                  ? Math.round((totalUsd / summary.totalFundingAmountUsd) * 100)
                  : 0;

              return (
                <div
                  key={industry}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-slate-700">
                      {industry}
                    </span>
                    <span className="text-xs font-semibold text-indigo-600 tabular-nums">
                      {share}%
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-slate-900 tabular-nums">
                    {formatFundingAmount(totalUsd, "USD", true)}
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${Math.max(share, 6)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Main Searchable & Filterable Funding Records Table */}
      <FundingRecordsExplorer
        records={records}
        title="Recent & Tracked Funding Records"
        subtitle="Search across startups or filter by funding type, industry, and location. Click any row to inspect deal details."
      />
    </>
  );
}

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      {/* Page Intro Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Executive snapshot of tracked startup funding activity and recent
            venture announcements.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/funding-records"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            Open Full Ledger
          </Link>
          <Link
            href="/companies"
            className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            Browse Companies
          </Link>
        </div>
      </div>

      <Suspense fallback={<DashboardLoadingSkeleton />}>
        <OverviewContent />
      </Suspense>
    </div>
  );
}
