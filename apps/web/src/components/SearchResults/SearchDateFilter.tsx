"use client";

import { useState } from "react";
import { useRange } from "react-instantsearch";
import { useT } from "next-i18next/client";

import { CalendarIcon } from "@/components/icons/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover/popover";
import { Slider } from "@/components/ui/slider/slider";
import { cn } from "@/lib/cn";

function yearToStartTimestamp(year: number): number {
  return Math.floor(Date.UTC(year, 0, 1) / 1000);
}

function yearToEndTimestamp(year: number): number {
  return Math.floor(Date.UTC(year, 11, 31, 23, 59, 59) / 1000);
}

function timestampToYear(timestamp: number): number {
  return new Date(timestamp * 1000).getUTCFullYear();
}

// react-instantsearch represents an unset bound as +/-Infinity, not
// undefined — Number.isFinite (unlike typeof) correctly excludes it, but
// doesn't narrow the type on its own, so this wraps both checks in one guard.
function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

type SearchDateFilterContentProps = Readonly<{
  minYear: number;
  maxYear: number;
  startYear: number;
  endYear: number;
  /** Raw facet-stat bounds, in seconds — a thumb left at its edge year must
   * refine back to these exact values, not a synthesized start/end-of-year,
   * or the connector rejects the refinement for exceeding the known range. */
  rangeMinTimestamp: number;
  rangeMaxTimestamp: number;
  refine: (range: [number | undefined, number | undefined]) => void;
}>;

const SearchDateFilterContent = ({
  minYear,
  maxYear,
  startYear,
  endYear,
  rangeMinTimestamp,
  rangeMaxTimestamp,
  refine,
}: SearchDateFilterContentProps) => {
  const { t } = useT("content-listing");
  const [draftRange, setDraftRange] = useState<[number, number]>([
    startYear,
    endYear,
  ]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={t("dateRangeSelectedLabel", {
            from: draftRange[0],
            to: draftRange[1],
          })}
          className={cn(
            "body-sm-regular border-border-input-selected flex h-10 shrink-0 items-center gap-2 rounded-sm border bg-transparent px-3 py-2 whitespace-nowrap",
            "data-[state=open]:border-border-input-focused",
          )}
        >
          <CalendarIcon className="text-text-input-icon-default shrink-0" />
          {t("dateRangeLabel", {
            from: draftRange[0],
            to: draftRange[1],
          })}
        </button>
      </PopoverTrigger>
      <PopoverContent className="border-border-base-secondary bg-bg-base-primary rounded-base flex w-80 flex-col gap-4 border px-4 pt-6 pb-2 shadow-[0_1px_2px_-1px_var(--box-shadow-base),0_4px_4px_0_var(--box-shadow-base)]">
        <Slider
          min={minYear}
          max={maxYear}
          step={1}
          minStepsBetweenThumbs={1}
          value={draftRange}
          minThumbLabel={t("dateRangeFromLabel")}
          maxThumbLabel={t("dateRangeToLabel")}
          onValueChange={([next0, next1]) => {
            setDraftRange([next0, next1]);
          }}
          onValueCommit={([next0, next1]) => {
            refine([
              Math.max(yearToStartTimestamp(next0), rangeMinTimestamp),
              Math.min(yearToEndTimestamp(next1), rangeMaxTimestamp),
            ]);
          }}
        />
        <div className="label-md-regular flex items-center justify-between">
          <span>{draftRange[0]}</span>
          <span>{draftRange[1]}</span>
        </div>
      </PopoverContent>
    </Popover>
  );
};

/**
 * Year-range filter on `publicationTimestamp`. Reads Algolia's facet stats for
 * the slider bounds (current year back to the oldest indexed content) and
 * only calls `refine` on release, per the design — dragging never re-queries.
 */
export const SearchDateFilter = () => {
  const { range, start, canRefine, refine } = useRange({
    attribute: "publicationTimestamp",
  });

  if (!canRefine || range.min == null || range.max == null) {
    return null;
  }

  const minYear = timestampToYear(range.min);
  const maxYear = timestampToYear(range.max);
  const startYear = isFiniteNumber(start[0])
    ? timestampToYear(start[0])
    : minYear;
  const endYear = isFiniteNumber(start[1])
    ? timestampToYear(start[1])
    : maxYear;

  return (
    <SearchDateFilterContent
      // Bounds are stable for the life of the index — keying on them just
      // resets local drag state the one time real stats replace the initial
      // unknown range, without a manual sync effect.
      key={`${minYear}-${maxYear}`}
      minYear={minYear}
      maxYear={maxYear}
      startYear={startYear}
      endYear={endYear}
      rangeMinTimestamp={range.min}
      rangeMaxTimestamp={range.max}
      refine={refine}
    />
  );
};

SearchDateFilter.displayName = "SearchDateFilter";
