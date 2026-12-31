import type { JSX } from "react";

import type { EligibilityResult } from "../lib/api/types";

export interface DetentionTimelineProps {
  detentionStartDate: string;
  delayByAccusedDays: number;
  result: EligibilityResult;
}

const MS_PER_DAY = 86_400_000;
const SVG_WIDTH = 720;
const SVG_HEIGHT = 86;
const BAR_LEFT = 24;
const BAR_RIGHT = 696;
const BAR_WIDTH = BAR_RIGHT - BAR_LEFT;
const BAR_Y = 34;
const BAR_HEIGHT = 16;

function parseIsoUtc(iso: string): number | null {
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return null;
  }
  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

function formatShortDate(iso: string | null): string {
  if (!iso) {
    return "unknown";
  }
  const ms = parseIsoUtc(iso);
  if (ms === null) {
    return iso;
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(ms));
}

function formatCount(value: number): string {
  return value > 9999 ? new Intl.NumberFormat("en-IN").format(value) : String(value);
}

function diffDays(startIso: string, endIso: string | null): number | null {
  if (!endIso) {
    return null;
  }
  const s = parseIsoUtc(startIso);
  const e = parseIsoUtc(endIso);
  if (s === null || e === null) {
    return null;
  }
  return Math.round((e - s) / MS_PER_DAY);
}

export function DetentionTimeline({
  detentionStartDate,
  delayByAccusedDays,
  result,
}: DetentionTimelineProps): JSX.Element {
  const exceedsMaxTerm = result.reasons.some((reason) => reason.code === "EXCEEDS_MAX_TERM");
  const isLifeExcluded = result.status === "NOT_ELIGIBLE" || result.max_term_end_date === null;

  if (isLifeExcluded) {
    const label = `Custody started ${formatShortDate(detentionStartDate)}. Day ${formatCount(result.days_in_custody)} in custody. Section 479(1) does not apply to offences carrying death or life imprisonment.`;
    return (
      <div className="flex flex-col gap-2">
        <svg
          role="img"
          aria-label={label}
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="h-auto w-full"
        >
          <rect
            x={BAR_LEFT}
            y={BAR_Y}
            width={BAR_WIDTH}
            height={BAR_HEIGHT}
            rx={4}
            fill="var(--noteligible-bg)"
            stroke="var(--border-strong)"
            strokeWidth={1.5}
          />
          <text
            x={SVG_WIDTH / 2}
            y={BAR_Y + 12}
            textAnchor="middle"
            fontSize={11}
            fontFamily="var(--font-ui)"
            fill="var(--noteligible-fg)"
          >
            Not eligible under Section 479(1) — no threshold ruler applies
          </text>
          <text x={BAR_LEFT} y={70} fontSize={11} fontFamily="var(--font-mono)" fill="var(--ink-700)">
            Start: {formatShortDate(detentionStartDate)}
          </text>
          <text x={BAR_RIGHT} y={70} textAnchor="end" fontSize={11} fontFamily="var(--font-mono)" fill="var(--ink-700)">
            Today: {formatShortDate(result.as_of_date)}
          </text>
        </svg>
        <p className="font-mono text-[13px] text-ink-700">
          Day {formatCount(result.days_in_custody)} in custody. Maximum-term threshold ruler is not
          applicable.
        </p>
      </div>
    );
  }

  const totalSpan = Math.max(1, (result.max_punishment_days ?? 0) + Math.max(0, delayByAccusedDays));
  const xForDays = (days: number): number =>
    BAR_LEFT + Math.min(1, Math.max(0, days / totalSpan)) * BAR_WIDTH;

  const oneThirdOffset = diffDays(detentionStartDate, result.one_third_date);
  const oneHalfOffset = diffDays(detentionStartDate, result.one_half_date);
  const todayX = xForDays(result.days_in_custody);
  const delayWidth = Math.max(0, xForDays(delayByAccusedDays) - BAR_LEFT);
  const filledWidth = Math.max(0, todayX - BAR_LEFT);

  const isOneThirdActive = result.threshold === "ONE_THIRD" || (result.provisional && result.threshold === null);
  const isOneHalfActive = result.threshold === "ONE_HALF";
  const barStroke = exceedsMaxTerm
    ? "var(--overdue-fg)"
    : result.provisional
      ? "var(--review-fg)"
      : "var(--border-strong)";

  const summary =
    `Day ${formatCount(result.days_in_custody)} of ${formatCount(totalSpan)}. ` +
    `One-third on ${formatShortDate(result.one_third_date)}, ` +
    `one-half on ${formatShortDate(result.one_half_date)}` +
    (delayByAccusedDays > 0 ? `. Includes ${delayByAccusedDays} accused-delay days.` : ".") +
    (exceedsMaxTerm ? " Past maximum term." : "");

  return (
    <div className="flex flex-col gap-2">
      <svg
        role="img"
        aria-label={summary}
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        className="h-auto w-full"
      >
        <defs>
          <pattern id="mukti-delay-hatch" width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={8} height={8} fill="var(--surface-sunk)" />
            <line x1={0} y1={0} x2={0} y2={8} stroke="var(--border-strong)" strokeWidth={2} />
          </pattern>
        </defs>

        <rect
          x={BAR_LEFT}
          y={BAR_Y}
          width={BAR_WIDTH}
          height={BAR_HEIGHT}
          rx={3}
          fill="var(--surface-sunk)"
          stroke={barStroke}
          strokeWidth={1.5}
          strokeDasharray={result.provisional ? "5 3" : undefined}
        />

        <rect
          x={BAR_LEFT}
          y={BAR_Y}
          width={filledWidth}
          height={BAR_HEIGHT}
          rx={3}
          fill={exceedsMaxTerm ? "var(--overdue-fg)" : "var(--ink-900)"}
        />

        {delayWidth > 0 ? (
          <rect
            x={BAR_LEFT}
            y={BAR_Y}
            width={delayWidth}
            height={BAR_HEIGHT}
            rx={2}
            fill="url(#mukti-delay-hatch)"
            stroke="var(--border-strong)"
            strokeWidth={1}
          />
        ) : null}

        {oneThirdOffset !== null ? (
          <g>
            <line
              x1={xForDays(oneThirdOffset)}
              y1={BAR_Y - (isOneThirdActive ? 10 : 5)}
              x2={xForDays(oneThirdOffset)}
              y2={BAR_Y + BAR_HEIGHT + (isOneThirdActive ? 10 : 5)}
              stroke={isOneThirdActive ? "var(--saffron-500)" : "var(--ink-500)"}
              strokeWidth={isOneThirdActive ? 3.5 : 2}
            />
            <text
              x={xForDays(oneThirdOffset)}
              y={16}
              textAnchor="middle"
              fontSize={10}
              fontWeight={isOneThirdActive ? 600 : 400}
              fontFamily="var(--font-mono)"
              fill={isOneThirdActive ? "var(--ink-900)" : "var(--ink-500)"}
            >
              1/3
            </text>
          </g>
        ) : null}

        {oneHalfOffset !== null ? (
          <g>
            <line
              x1={xForDays(oneHalfOffset)}
              y1={BAR_Y - (isOneHalfActive ? 10 : 5)}
              x2={xForDays(oneHalfOffset)}
              y2={BAR_Y + BAR_HEIGHT + (isOneHalfActive ? 10 : 5)}
              stroke={isOneHalfActive ? "var(--saffron-500)" : "var(--ink-500)"}
              strokeWidth={isOneHalfActive ? 3.5 : 2}
            />
            <text
              x={xForDays(oneHalfOffset)}
              y={16}
              textAnchor="middle"
              fontSize={10}
              fontWeight={isOneHalfActive ? 600 : 400}
              fontFamily="var(--font-mono)"
              fill={isOneHalfActive ? "var(--ink-900)" : "var(--ink-500)"}
            >
              1/2
            </text>
          </g>
        ) : null}

        <line
          x1={todayX}
          y1={BAR_Y - 12}
          x2={todayX}
          y2={BAR_Y + BAR_HEIGHT + 12}
          stroke={exceedsMaxTerm ? "var(--overdue-fg)" : "var(--ink-900)"}
          strokeWidth={2}
        />

        <text x={BAR_LEFT} y={74} fontSize={10} fontFamily="var(--font-mono)" fill="var(--ink-700)">
          Start {formatShortDate(detentionStartDate)}
        </text>
        <text x={BAR_RIGHT} y={74} textAnchor="end" fontSize={10} fontFamily="var(--font-mono)" fill={exceedsMaxTerm ? "var(--overdue-fg)" : "var(--ink-700)"}>
          {exceedsMaxTerm ? "Past maximum term" : `Max ${formatShortDate(result.max_term_end_date)}`}
        </text>
      </svg>
      <p className="font-mono text-[13px] text-ink-700">{summary}</p>
    </div>
  );
}
