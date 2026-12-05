import { Suspense } from "react";
import {
  ApiErrorNotice,
  DashboardLoadingSkeleton,
} from "@/components/dashboard-feedback";
import { FundingRecordsExplorer } from "@/components/funding-records-explorer";
import { getHistoricalFundingDataset } from "@/lib/storage/historical-store";
import {
  computeKpiSummary,
  formatFundingAmount,
  formatIsoDate,
} from "@/lib/utils/funding-helpers";

async function FundingRecordsContent() {
  const result = await getHistoricalFundingDataset();

  if (result.error) {
    return <ApiErrorNotice message={result.error} />;
  }

  const summary = computeKpiSummary(result.records);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 tabular-nums">
          {summary.totalFundingRecords} Records
        </span>
        <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 tabular-nums">
          {formatFundingAmount(summary.totalFundingAmountUsd, "USD", true)} USD
          Disclosed
        </span>
        {result.lastCollectedAt ? (
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-600 tabular-nums">
            Last collected: {formatIsoDate(result.lastCollectedAt.slice(0, 10))}
          </span>
        ) : null}
      </div>

      <FundingRecordsExplorer
        records={result.records}
        title="All Funding Announcements"
        subtitle="Use search and multi-facet filters below to narrow down funding events."
      />
    </>
  );
}

export default function FundingRecordsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Funding Records
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Historical ledger of startup financing rounds across stages,
          industries, and regions from Intellizence.
        </p>
      </div>

      <Suspense fallback={<DashboardLoadingSkeleton />}>
        <FundingRecordsContent />
      </Suspense>
    </div>
  );
}
