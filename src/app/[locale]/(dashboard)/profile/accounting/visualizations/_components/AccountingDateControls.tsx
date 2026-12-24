import { type ReactNode, useId, useState } from 'react';

import { useIsPagePending } from '~/components/PendingPage';
import { Button } from '~/components/ui/button';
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
    defaultAccountingGrouping,
} from '~/lib/accounting/visualization';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';

enum RangeSelection {
    AllTime = 'all-time',
    Custom = 'custom',
    Year = 'year',
}

interface AccountingDateControlsProperties {
    bounds: AccountingDateRange;
    children: ReactNode;
    grouping: AccountingGrouping;
    onChange: (
        range: AccountingDateRange,
        grouping: AccountingGrouping,
        isAllTime: boolean,
    ) => void;
    range: AccountingDateRange;
}

type Selection =
    | { draft: IsoDateRange; isApplied: boolean; kind: RangeSelection.Custom }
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
    children,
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
                  ...periodsInYear(periodText, selection.year),
              ]
            : [];
    const customRange =
        selection.kind === RangeSelection.Custom
            ? completeCustomRange(bounds, selection.draft)
            : null;
    const canApplyCustom =
        selection.kind === RangeSelection.Custom &&
        customRange !== null &&
        (!selection.isApplied || !isSameRange(range, customRange));
    const isEditingCustom =
        selection.kind === RangeSelection.Custom &&
        (customRange === null || canApplyCustom);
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
                    isApplied: false,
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

    return (
        <search
            aria-label={t('filters')}
            className="grid min-w-0 grid-cols-2 items-end gap-3 md:flex md:flex-wrap"
        >
            <DateControlSelect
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
                    label={t('period')}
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
            {selection.kind === RangeSelection.Custom && (
                <>
                    <div className="col-span-2 min-w-0 md:col-span-1">
                        <FilterIsoDateRange
                            calendarStart={range.to}
                            label={customDateLabel(text, selection.draft)}
                            max={bounds.to}
                            min={bounds.from}
                            onChange={(draft) =>
                                setState((current) => ({
                                    ...current,
                                    value: {
                                        draft,
                                        isApplied: false,
                                        kind: RangeSelection.Custom,
                                    },
                                }))
                            }
                            placeholder={t('chooseCustom')}
                            value={selection.draft}
                        />
                    </div>
                    <Button
                        className="rounded-full"
                        disabled={!canApplyCustom || hasPendingRangeChange}
                        onClick={() => {
                            if (customRange !== null)
                                applySelection(
                                    { ...selection, isApplied: true },
                                    customRange,
                                );
                        }}
                        type="button"
                        variant="outline"
                    >
                        {t('apply')}
                    </Button>
                </>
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
            {children}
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

function DateControlSelect(
    properties: ToolbarSelectProperties,
): React.JSX.Element {
    const id = useId();
    return (
        <div className="flex min-w-0 flex-col gap-1">
            <Label className={FILTER_LABEL_CLASS} htmlFor={id}>
                {properties.label}
            </Label>
            <ToolbarSelect
                {...properties}
                className={FILTER_FIELD_WIDTH}
                id={id}
            />
        </div>
    );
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
    return { draft: range, isApplied: true, kind: RangeSelection.Custom };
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
