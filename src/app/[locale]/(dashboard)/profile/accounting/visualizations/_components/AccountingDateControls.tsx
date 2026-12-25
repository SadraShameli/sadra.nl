import { useId, useState } from 'react';

import { useIsPagePending } from '~/components/PendingPage';
import {
    FILTER_FIELD_WIDTH,
    FILTER_LABEL_CLASS,
} from '~/components/ui/filter-control';
import {
    FilterIsoDateRange,
    type IsoDateRange,
} from '~/components/ui/filter-iso-date-range';
import { Label } from '~/components/ui/label';
import { SkeletonText } from '~/components/ui/skeleton';
import {
    ToolbarSelect,
    type ToolbarSelectProperties,
} from '~/components/ui/toolbar-select';
import {
    accountingChartPeriods,
    type AccountingDateRange,
    accountingDateRangeSchema,
    AccountingGrouping,
    accountingGroupingOptions,
    accountingPeriodRanges,
    type AccountingPeriodText,
    accountingRangeWithin,
    defaultAccountingGrouping,
} from '~/lib/accounting/visualization';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

enum RangeSelection {
    AllTime = 'all-time',
    Custom = 'custom',
    Year = 'year',
}

interface AccountingDateControlsProperties {
    bounds: AccountingDateRange;
    grouping: AccountingGrouping;
    onChange: (
        range: AccountingDateRange,
        grouping: AccountingGrouping,
        isAllTime: boolean,
    ) => void;
    range: AccountingDateRange;
}

type Selection =
    | { draft: IsoDateRange; kind: RangeSelection.Custom }
    | { kind: RangeSelection.AllTime }
    | { kind: RangeSelection.Year; period: string; year: string };

interface SelectionState {
    bounds: AccountingDateRange;
    range: AccountingDateRange;
    requestedRange?: AccountingDateRange;
    value: Selection;
}

interface YearPeriod {
    label: string;
    range: AccountingDateRange;
    value: string;
}

const ISO_YEAR_LENGTH = 4;
const FULL_YEAR = 'full-year';
const YEAR_GROUPINGS = [
    AccountingGrouping.Quarter,
    AccountingGrouping.Month,
] as const;

export function AccountingDateControls({
    bounds,
    grouping,
    onChange,
    range,
}: AccountingDateControlsProperties): React.JSX.Element {
    const text = useText('accounting.visualizations.dates');
    const periodText = useText('accounting.visualizations.periods');
    const { t } = text;
    const isPending = useIsPagePending();
    const [state, setState] = useState<SelectionState>(() => ({
        bounds,
        range,
        value: selectionForRange(bounds, range),
    }));
    const hasSameBounds = isSameRange(bounds, state.bounds);
    let selection = state.value;
    if (!hasSameBounds || !isSameRange(range, state.range)) {
        const isMatchesRequestedRange =
            state.requestedRange !== undefined &&
            isSameRange(range, state.requestedRange);
        const isCurrentRange = isSameRange(range, state.range);
        if (
            !isCurrentRange &&
            !isMatchesRequestedRange &&
            (selection.kind !== RangeSelection.AllTime ||
                !isSameRange(bounds, range))
        ) {
            selection = selectionForRange(bounds, range);
        }
        setState({ bounds, range, value: selection });
    }

    const years = availableYears(bounds);
    const groupings = accountingGroupingOptions(range);
    const activeGrouping = groupings.includes(grouping)
        ? grouping
        : defaultAccountingGrouping(range);
    const yearPeriods =
        selection.kind === RangeSelection.Year
            ? [
                  {
                      label: t('fullYear'),
                      range: calendarYearRange(selection.year),
                      value: FULL_YEAR,
                  },
                  ...periodsInYear(periodText, selection.year).filter(
                      (period) => hasOverlap(period.range, bounds),
                  ),
              ]
            : [];
    const isEditingCustom =
        selection.kind === RangeSelection.Custom &&
        completeCustomRange(bounds, selection.draft) === null;
    const shownDates = accountingRangeWithin(range, bounds);
    const hasPendingRangeChange =
        state.requestedRange !== undefined &&
        !isSameRange(range, state.requestedRange);

    function applySelection(
        value: Selection,
        requestedRange: AccountingDateRange,
    ): void {
        setState({ bounds, range, requestedRange, value });

        const groupingsForRequest = accountingGroupingOptions(requestedRange);
        const nextGrouping =
            grouping === defaultAccountingGrouping(range) ||
            !groupingsForRequest.includes(grouping)
                ? defaultAccountingGrouping(requestedRange)
                : grouping;
        onChange(
            requestedRange,
            nextGrouping,
            value.kind === RangeSelection.AllTime,
        );
    }

    function selectRange(value: string): void {
        const preset = Object.values(RangeSelection).find(
            (option: string) => option === value,
        );
        if (preset === RangeSelection.AllTime) {
            applySelection({ kind: RangeSelection.AllTime }, bounds);
        } else if (preset === RangeSelection.Custom) {
            setState({
                bounds,
                range,
                value: {
                    draft: { from: null, to: null },
                    kind: RangeSelection.Custom,
                },
            });
        } else if (years.includes(value)) {
            applySelection(
                { kind: RangeSelection.Year, period: FULL_YEAR, year: value },
                calendarYearRange(value),
            );
        }
    }

    function changeCustom(draft: IsoDateRange): void {
        const value: Selection = { draft, kind: RangeSelection.Custom };
        const customRange = completeCustomRange(bounds, draft);
        if (customRange === null)
            setState((current) => ({ ...current, value }));
        else applySelection(value, customRange);
    }

    return (
        <search
            aria-label={t('filters')}
            className="grid min-w-0 grid-cols-2 items-end gap-3 rounded-xl border border-line bg-surface-raised p-4 md:flex md:flex-wrap md:p-6"
        >
            <DateControlSelect
                className={cn(
                    selection.kind === RangeSelection.Year && 'col-span-2',
                )}
                label={t('range')}
                onValueChange={selectRange}
                options={[
                    { label: t('allTime'), value: RangeSelection.AllTime },
                    ...years.map((year) => ({ label: year, value: year })),
                    { label: t('custom'), value: RangeSelection.Custom },
                ]}
                value={
                    selection.kind === RangeSelection.Year
                        ? selection.year
                        : selection.kind
                }
            />
            {selection.kind === RangeSelection.Year && (
                <DateControlSelect
                    label={t('yearPart')}
                    onValueChange={(value) => {
                        const period = yearPeriods.find(
                            (period) => period.value === value,
                        );
                        if (period !== undefined) {
                            applySelection(
                                { ...selection, period: value },
                                period.range,
                            );
                        }
                    }}
                    options={yearPeriods}
                    value={selection.period}
                />
            )}
            <DateControlSelect
                disabled={isEditingCustom || hasPendingRangeChange}
                label={t('groupBy')}
                onValueChange={(value) => {
                    const nextGrouping = groupings.find(
                        (option: string) => option === value,
                    );
                    if (nextGrouping !== undefined)
                        onChange(
                            range,
                            nextGrouping,
                            selection.kind === RangeSelection.AllTime,
                        );
                }}
                options={groupings.map((option) => ({
                    label: isPending ? (
                        <SkeletonText className="w-16" />
                    ) : (
                        t(`groupings.${option}`)
                    ),
                    value: option,
                }))}
                value={activeGrouping}
            />
            {selection.kind === RangeSelection.Custom ? (
                <div className="col-span-2 min-w-0 *:w-full md:basis-full md:*:w-fit">
                    <FilterIsoDateRange
                        label={customDateLabel(text, selection.draft)}
                        max={bounds.to}
                        min={bounds.from}
                        onChange={changeCustom}
                        placeholder={t('chooseCustom')}
                        value={selection.draft}
                    />
                    <p
                        aria-live="polite"
                        className="m-0 mt-2 text-sm text-ink-muted empty:hidden"
                    >
                        {isEditingCustom &&
                            t('shownDates', {
                                dates: text.format.dateRange(
                                    shownDates.from,
                                    shownDates.to,
                                ),
                            })}
                    </p>
                </div>
            ) : (
                <p
                    aria-live="polite"
                    className={cn(
                        'col-span-2 m-0 text-sm whitespace-nowrap text-ink-muted md:flex md:h-9 md:items-center',
                        selection.kind === RangeSelection.Year &&
                            'sr-only md:sr-only',
                    )}
                >
                    {isPending ? (
                        <SkeletonText className="w-44" />
                    ) : (
                        text.format.dateRange(shownDates.from, shownDates.to)
                    )}
                </p>
            )}
        </search>
    );
}

function availableYears(bounds: AccountingDateRange): string[] {
    const first = Number(yearOf(bounds.from));
    const last = Number(yearOf(bounds.to));
    return Array.from({ length: last - first + 1 }, (_, offset) =>
        String(last - offset).padStart(ISO_YEAR_LENGTH, '0'),
    );
}

function calendarYearRange(year: string): AccountingDateRange {
    return { from: `${year}-01-01`, to: `${year}-12-31` };
}

function completeCustomRange(
    bounds: AccountingDateRange,
    draft: IsoDateRange,
): AccountingDateRange | null {
    const parsed = accountingDateRangeSchema.safeParse(draft);
    return !parsed.success ||
        parsed.data.from < bounds.from ||
        parsed.data.to > bounds.to
        ? null
        : parsed.data;
}

function customDateLabel(
    { format, t }: TextContext<'accounting.visualizations.dates'>,
    { from, to }: IsoDateRange,
): string {
    if (from === null) return t('chooseCustom');
    const dates = to === null ? format.date(from) : format.dateRange(from, to);
    return t('customDates', { dates });
}

function DateControlSelect({
    className,
    ...properties
}: ToolbarSelectProperties): React.JSX.Element {
    const id = useId();
    return (
        <div className={cn('flex min-w-0 flex-col gap-1', className)}>
            <Label className={FILTER_LABEL_CLASS} htmlFor={id}>
                {properties.label}
            </Label>
            <ToolbarSelect
                {...properties}
                className={cn(FILTER_FIELD_WIDTH, 'max-w-none')}
                id={id}
            />
        </div>
    );
}

function hasOverlap(
    left: AccountingDateRange,
    right: AccountingDateRange,
): boolean {
    return left.from <= right.to && right.from <= left.to;
}

function isSameRange(
    left: AccountingDateRange,
    right: AccountingDateRange,
): boolean {
    return left.from === right.from && left.to === right.to;
}

function periodsInYear(text: AccountingPeriodText, year: string): YearPeriod[] {
    return YEAR_GROUPINGS.flatMap((grouping) =>
        accountingChartPeriods(text, calendarYearRange(year), grouping).map(
            ({ from, label, to }) => ({
                label,
                range: { from, to },
                value: yearPeriodValue(grouping, from),
            }),
        ),
    );
}

function selectionForRange(
    bounds: AccountingDateRange,
    range: AccountingDateRange,
): Selection {
    if (isSameRange(bounds, range)) return { kind: RangeSelection.AllTime };

    const year = yearOf(range.from);
    if (
        year === yearOf(range.to) &&
        year >= yearOf(bounds.from) &&
        year <= yearOf(bounds.to)
    ) {
        const period = yearPeriodOf(year, range);
        if (period !== null) return { kind: RangeSelection.Year, period, year };
    }
    return { draft: range, kind: RangeSelection.Custom };
}

function yearOf(date: string): string {
    return date.slice(0, ISO_YEAR_LENGTH);
}

function yearPeriodOf(year: string, range: AccountingDateRange): null | string {
    const fullYear = calendarYearRange(year);
    if (isSameRange(fullYear, range)) return FULL_YEAR;
    const grouping = YEAR_GROUPINGS.find((candidate) =>
        accountingPeriodRanges(fullYear, candidate).some((period) =>
            isSameRange(period, range),
        ),
    );
    return grouping === undefined
        ? null
        : yearPeriodValue(grouping, range.from);
}

function yearPeriodValue(grouping: AccountingGrouping, from: string): string {
    return `${grouping}-${from}`;
}
