import { Moon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import type { ProgramBlock, ProgramDay } from '~/lib/lifting/types';

import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { type Translator } from '~/lib/i18n/Translator';
import { programDayName } from '~/lib/lifting/programs/BuiltInProgramText';

interface BlockRow {
    readonly detail: null | string;
    readonly name: ReactNode;
    readonly scheme: ReactNode;
}

const PENDING_ROWS: readonly BlockRow[] = Array.from({ length: 3 }, () => ({
    detail: null,
    name: <SkeletonText className="w-36" />,
    scheme: <SkeletonText className="w-10" />,
}));

export function PendingProgramDayCard({
    dayNumber,
}: {
    readonly dayNumber: number;
}) {
    const t = useTranslations('lifting');
    return (
        <DayPanel
            description={t('programs.day', { day: dayNumber })}
            rows={PENDING_ROWS}
            title={<SkeletonText className="w-28" />}
        />
    );
}

export function ProgramDayCard({
    day,
    dayNumber,
}: {
    readonly day: ProgramDay;
    readonly dayNumber: number;
}) {
    const t = useTranslations('lifting');
    const rows = day.blocks.flatMap((block) => blockRows(t, block));
    const dayLabel = t('programs.day', { day: dayNumber });
    return (
        <DayPanel
            description={dayLabel}
            rows={rows}
            title={
                <span className="flex items-center gap-2">
                    {programDayName(t, day.name) || dayLabel}
                    {day.isDeload && <Badge>{t('programs.deload')}</Badge>}
                </span>
            }
        />
    );
}

function blockRows(
    t: Translator<'lifting'>,
    block: ProgramBlock,
): readonly BlockRow[] {
    switch (block.kind) {
        case 'amrap': {
            return [
                {
                    detail: percentDetail(t, block.pct1rm),
                    name: exerciseName(block.exerciseSlug),
                    scheme:
                        block.targetReps === undefined
                            ? t('programs.schedule.amrap')
                            : t('programs.schedule.amrapTarget', {
                                  reps: block.targetReps,
                              }),
                },
            ];
        }
        case 'emom': {
            return [
                {
                    detail: null,
                    name: exerciseName(block.exerciseSlug),
                    scheme: t('programs.schedule.emom', {
                        minutes: block.minutes,
                        reps: block.repsPerMinute,
                    }),
                },
            ];
        }
        case 'pyramid': {
            return [
                {
                    detail: null,
                    name: exerciseName(block.exerciseSlug),
                    scheme: block.setSchemes
                        .map((set) => String(set.reps))
                        .join(' / '),
                },
            ];
        }
        case 'straight': {
            return [
                {
                    detail: percentDetail(t, block.pct1rm),
                    name: exerciseName(block.exerciseSlug),
                    scheme: `${String(block.sets)} × ${String(block.reps)}`,
                },
            ];
        }
        case 'superset': {
            return block.group
                .flatMap((member) => blockRows(t, member))
                .map((row) => ({
                    ...row,
                    detail:
                        row.detail === null
                            ? t('programs.schedule.superset')
                            : t('programs.schedule.supersetDetail', {
                                  detail: row.detail,
                              }),
                }));
        }
        case 'topset_backoff': {
            return [
                {
                    detail: t('programs.schedule.topset', {
                        backoff: block.backoffPct,
                        top: block.topPct,
                    }),
                    name: exerciseName(block.exerciseSlug),
                    scheme: `1 + ${String(block.backoffSets)} × ${String(block.reps)}`,
                },
            ];
        }
    }
}

function DayPanel({
    description,
    rows,
    title,
}: {
    readonly description: string;
    readonly rows: readonly BlockRow[];
    readonly title: ReactNode;
}) {
    const t = useTranslations('lifting');
    return (
        <ToolPanel
            className="gap-4 py-5"
            description={description}
            title={title}
        >
            {rows.length === 0 ? (
                <EmptyState
                    icon={Moon}
                    size={EmptyStateSize.Compact}
                    title={t('programs.restDay')}
                />
            ) : (
                <ul className="divide-y divide-border/60">
                    {rows.map((row, index) => (
                        <li
                            className="flex items-baseline justify-between gap-4 py-2 first:pt-0 last:pb-0"
                            key={index}
                        >
                            <span className="min-w-0 text-sm text-foreground">
                                {row.name}
                                {row.detail !== null && (
                                    <span className="block text-xs text-muted-foreground">
                                        {row.detail}
                                    </span>
                                )}
                            </span>
                            <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                                {row.scheme}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </ToolPanel>
    );
}

function exerciseName(slug: string): string {
    const words = slug.replaceAll('-', ' ');
    return words.charAt(0).toUpperCase() + words.slice(1);
}

function percentDetail(
    t: Translator<'lifting'>,
    pct1rm: number | undefined,
): null | string {
    return pct1rm === undefined
        ? null
        : t('programs.schedule.atPercent', { percent: pct1rm });
}
