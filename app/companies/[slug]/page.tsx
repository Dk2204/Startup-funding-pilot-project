import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DashboardLoadingSkeleton } from "@/components/dashboard-feedback";
import { getCompanyProfileBySlug } from "@/lib/storage/historical-store";
import { formatFundingAmount, formatIsoDate } from "@/lib/utils/funding-helpers";

type CompanyDetailProps = PageProps<"/companies/[slug]">;

export async function generateMetadata({
  params,
}: CompanyDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getCompanyProfileBySlug(slug);

  if (!profile) {
    return {
      title: "Company Not Found | Intellizence",
    };
  }

  const { company } = profile;
  return {
    title: `${company.companyName} Funding Profile | Intellizence`,
    description: `${company.companyName} (${company.industry}, ${company.location}) — ${company.roundsCount} historical funding round(s) tracked.`,
  };
}

async function CompanyProfileContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = await getCompanyProfileBySlug(slug);
  if (!profile) {
    notFound();
  }

  const { company, rounds, lastCollectedAt } = profile;
  const displayTotal =
    company.totalFundingUsd > 0
      ? formatFundingAmount(company.totalFundingUsd, "USD", false)
      : formatFundingAmount(
          company.latestFundingAmount,
          company.latestCurrency,
          false,
        );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-slate-900">
            Overview
          </Link>
          <span>/</span>
          <Link href="/companies" className="hover:text-slate-900">
            Companies
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-700">
            {company.companyName}
          </span>
        </div>

        {lastCollectedAt ? (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            Historical data · Collected {formatIsoDate(lastCollectedAt.slice(0, 10))}
          </span>
        ) : null}
      </div>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700 ring-1 ring-inset ring-sky-200">
              {company.industry}
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              {company.companyName}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {company.location}
              {company.companyDomain ? ` · ${company.companyDomain}` : ""}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left sm:text-right">
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Disclosed Funding
            </div>
            <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
              {displayTotal}
            </div>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium text-slate-500">Latest Stage</dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {company.latestFundingType}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">
              Latest Announcement
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
              {formatIsoDate(company.latestAnnouncedDate)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">
              Tracked Rounds
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
              {company.roundsCount}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <h3 className="text-base font-semibold text-slate-900">
          Historical Funding Announcements
        </h3>
        <div className="mt-4 divide-y divide-slate-100">
          {rounds.map((round) => (
            <div
              key={round.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200">
                    {round.fundingType}
                  </span>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {formatIsoDate(round.announcedDate)}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-900">
                  {round.companyTagline}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Investors: {round.investors}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-slate-900 tabular-nums">
                  {formatFundingAmount(round.fundingAmount, round.currency, true)}
                </span>
                <Link
                  href={`/funding-records/${round.slug}`}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  View Round
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function CompanyProfilePage({
  params,
}: CompanyDetailProps) {
  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <CompanyProfileContent params={params} />
    </Suspense>
  );
}
