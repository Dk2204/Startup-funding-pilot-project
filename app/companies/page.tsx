import { Suspense } from "react";
import { CompaniesDirectory } from "@/components/companies-directory";
import {
  ApiErrorNotice,
  DashboardLoadingSkeleton,
} from "@/components/dashboard-feedback";
import { getHistoricalFundingDataset } from "@/lib/storage/historical-store";
import {
  deriveCompanySummaries,
  formatIsoDate,
} from "@/lib/utils/funding-helpers";

async function CompaniesContent() {
  const result = await getHistoricalFundingDataset();

  if (result.error) {
    return <ApiErrorNotice message={result.error} />;
  }

  const companies = deriveCompanySummaries(result.records);
  return (
    <div className="space-y-4">
      {result.lastCollectedAt ? (
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs text-slate-600 shadow-xs">
          <span>
            Historical company directory ({companies.length} companies)
          </span>
          <span className="font-medium text-slate-700 tabular-nums">
            Last collected: {formatIsoDate(result.lastCollectedAt.slice(0, 10))}
          </span>
        </div>
      ) : null}
      <CompaniesDirectory companies={companies} />
    </div>
  );
}

export default function CompaniesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Companies
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Directory of startups covered in the Intellizence dataset with
          disclosed capital and latest funding stage.
        </p>
      </div>

      <Suspense fallback={<DashboardLoadingSkeleton />}>
        <CompaniesContent />
      </Suspense>
    </div>
  );
}
