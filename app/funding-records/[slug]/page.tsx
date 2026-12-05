import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DashboardLoadingSkeleton } from "@/components/dashboard-feedback";
import { getFundingRecordBySlug } from "@/lib/storage/historical-store";
import { formatFundingAmount, formatIsoDate } from "@/lib/utils/funding-helpers";

type FundingDetailProps = PageProps<"/funding-records/[slug]">;

export async function generateMetadata({
  params,
}: FundingDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getFundingRecordBySlug(slug);

  if (!entry) {
    return {
      title: "Funding Record Not Found | Intellizence",
    };
  }

  const { record } = entry;
  const amountLabel = formatFundingAmount(
    record.fundingAmount,
    record.currency,
    true,
  );

  return {
    title: `${record.companyName} ${record.fundingType} (${amountLabel}) | Intellizence`,
    description: `${record.companyName} ${record.fundingType} funding announcement on ${formatIsoDate(record.announcedDate)} in ${record.industry} (${record.location}).`,
  };
}

async function FundingDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = await getFundingRecordBySlug(slug);
  if (!entry) {
    notFound();
  }

  const { record, raw, lastCollectedAt } = entry;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-slate-900">
            Overview
          </Link>
          <span>/</span>
          <Link href="/funding-records" className="hover:text-slate-900">
            Funding Records
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-700">{record.companyName}</span>
        </div>

        {lastCollectedAt ? (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            Historical record · Collected {formatIsoDate(lastCollectedAt.slice(0, 10))}
          </span>
        ) : null}
      </div>

      <article className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200">
              {record.fundingType}
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              {record.companyName}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              {record.companyTagline}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left sm:text-right">
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Deal Amount
            </div>
            <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
              {formatFundingAmount(record.fundingAmount, record.currency, false)}
            </div>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-xs font-medium text-slate-500">Announced Date</dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
              {formatIsoDate(record.announcedDate)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Industry</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {record.industry}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Location</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {record.location}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Lead Investors</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {record.leadInvestor}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">All Investors</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {record.investors}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">
              Reported Valuation
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {record.valuation ?? "Undisclosed"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Company Domain</dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {record.companyDomain ?? "Not specified"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">
              Investment Proceeds
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-900">
              {raw.investmentProceeds || "Not specified"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Record ID</dt>
            <dd className="mt-1 font-mono text-xs text-slate-600">{record.id}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <Link
            href={`/companies/${record.companySlug}`}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            View {record.companyName} Profile
          </Link>

          <div className="flex items-center gap-2.5">
            {record.sourceUrl ? (
              <a
                href={record.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Read Source Announcement
              </a>
            ) : null}
            <Link
              href="/funding-records"
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Back to Ledger
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}

export default function FundingRecordDetailPage({
  params,
}: FundingDetailProps) {
  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <FundingDetailContent params={params} />
    </Suspense>
  );
}
