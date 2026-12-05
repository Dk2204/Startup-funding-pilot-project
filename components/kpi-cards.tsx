import {
  CompaniesIcon,
  DollarCircleIcon,
  FundingRecordsIcon,
  SparkAnnouncementIcon,
} from "@/components/icons";
import type { DashboardKpiSummary } from "@/lib/types/funding";
import { formatFundingAmount, formatIsoDate } from "@/lib/utils/funding-helpers";

interface KpiCardsProps {
  summary: DashboardKpiSummary;
}

export function KpiCards({ summary }: KpiCardsProps) {
  const cards = [
    {
      label: "Total Funding Records",
      value: summary.totalFundingRecords.toLocaleString("en-US"),
      subtext: "Stored historical fundraising deals",
      icon: FundingRecordsIcon,
      accentClass: "bg-indigo-50 text-indigo-600 ring-indigo-100",
    },
    {
      label: "Total Funding Amount",
      value: formatFundingAmount(summary.totalFundingAmountUsd, "USD", true),
      subtext: `${formatFundingAmount(summary.totalFundingAmountUsd, "USD", false)} across ${summary.usdDisclosedCount} USD rounds`,
      icon: DollarCircleIcon,
      accentClass: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    },
    {
      label: "Companies Covered",
      value: summary.companiesCovered.toLocaleString("en-US"),
      subtext: "Unique funded startups tracked",
      icon: CompaniesIcon,
      accentClass: "bg-sky-50 text-sky-600 ring-sky-100",
    },
    {
      label: "Latest Funding Announcements",
      value: summary.latestAnnouncementsCount.toLocaleString("en-US"),
      subtext: summary.latestAnnouncedDate
        ? `Recent cycle through ${formatIsoDate(summary.latestAnnouncedDate)}`
        : "Highlighted in current reporting cycle",
      icon: SparkAnnouncementIcon,
      accentClass: "bg-violet-50 text-violet-600 ring-violet-100",
    },
  ] as const;

  return (
    <section
      aria-label="Key funding metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article
            key={card.label}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {card.label}
              </p>
              <span
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${card.accentClass}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
              {card.value}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">{card.subtext}</p>
          </article>
        );
      })}
    </section>
  );
}
