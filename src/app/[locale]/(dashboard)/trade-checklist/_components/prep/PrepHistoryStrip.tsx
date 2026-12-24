'use client';

import type { DailyPreparationRow } from '~/lib/schemas/tradingRows';

import { useIsPagePending } from '~/components/PendingPage';
import { Button } from '~/components/ui/button';
import { HeatScale } from '~/components/ui/heat-scale';
import { Skeleton } from '~/components/ui/skeleton';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

const SHOWN_DAYS = 30;

const DAY_CLASS =
    'app-trade-checklist__prep-history-day aspect-square h-auto w-full rounded-xl';

const NO_PREP_CLASS = 'bg-card/40 border-border/20 text-muted-foreground';

const MAX_PREP_SCORE_PERCENT = 100;

const PREP_SCORE_SCALE = HeatScale.between(0, MAX_PREP_SCORE_PERCENT);

const SCORED_PREP_CLASS = 'border-line text-ink';

interface PrepHistoryStripProperties {
    history: DailyPreparationRow[];
    onSelect: (date: string) => void;
    selectedDate: string;
    today: string;
    todayRow: DailyPreparationRow | null;
}

export function PrepHistoryStrip({
    history,
    onSelect,
    selectedDate,
    today,
}: PrepHistoryStripProperties) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const map = new Map(history.map((h) => [h.date, h]));
    const days = isPending ? [] : lastDays(today, SHOWN_DAYS).toReversed();

    return (
        <div
            className={cn(
                'app-trade-checklist__prep-history-strip',
                'grid grid-cols-6 gap-1.5 md:grid-cols-15 lg:grid-cols-30',
            )}
        >
            {isPending &&
                Array.from({ length: SHOWN_DAYS }, (_, index) => (
                    <Skeleton className={DAY_CLASS} key={index} />
                ))}
            {days.map((d) => {
                const row = map.get(d) ?? null;
                const score = row?.score ?? null;
                const dayNumber = Number(d.split('-', 3)[2]);
                const isToday = d === today;
                const isSelected = d === selectedDate;
                const day = {
                    date: format.date(d),
                    score:
                        score === null
                            ? t('prep.noPrep')
                            : `${format.decimal(score, 0)}%`,
                };
                return (
                    <Tooltip key={d}>
                        <TooltipTrigger asChild>
                            <Button
                                aria-label={t('prep.dayScoreLabel', day)}
                                aria-pressed={isSelected}
                                className={cn(
                                    DAY_CLASS,
                                    'border p-0 font-mono text-xs',
                                    scoreTone(score),
                                    isSelected && 'ring-2 ring-foreground',
                                    isToday &&
                                        !isSelected &&
                                        'ring-1 ring-foreground/50',
                                )}
                                data-state={isSelected ? 'selected' : 'idle'}
                                onClick={() => onSelect(d)}
                                type="button"
                                variant="ghost"
                            >
                                {dayNumber}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            {t('prep.dayScore', day)}
                        </TooltipContent>
                    </Tooltip>
                );
            })}
        </div>
    );
}

function lastDays(today: string, count: number): string[] {
    const out: string[] = [];
    const parts = today.split('-').map(Number);
    const y = parts[0] ?? 1970;
    const m = parts[1] ?? 1;
    const d = parts[2] ?? 1;
    const cursor = new Date(Date.UTC(y, m - 1, d));
    for (let index = 0; index < count; index++) {
        const yy = cursor.getUTCFullYear();
        const mm = String(cursor.getUTCMonth() + 1).padStart(2, '0');
        const dd = String(cursor.getUTCDate()).padStart(2, '0');
        out.push(`${yy}-${mm}-${dd}`);
        cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
    return out;
}

function scoreTone(score: null | number): string {
    return score === null
        ? NO_PREP_CLASS
        : cn(SCORED_PREP_CLASS, PREP_SCORE_SCALE.tileClassName(score));
}
