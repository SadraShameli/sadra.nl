'use client';

import { ChartNoAxesColumn } from 'lucide-react';
import { type ReactNode, useMemo } from 'react';

import {
    recoveryTimeBench,
    underwaterBench,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/drawdownBench';
import { PanelSubheading } from '~/components/PanelSubheading';
import { SampledSentence } from '~/components/SampledText';
import { knownCaption, StatStrip } from '~/components/StatStrip';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
} from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';
import { mean } from '~/lib/prop-calculator/stats';

import { readyValue } from './bankroll/bankrollStatItems';
import { benchCaption } from './benchCaption';
import { CaptionedFigure } from './CaptionedFigure';
import { SAMPLE_COUNT } from './pendingSamples';
import { ValueOrMissing } from './ValueOrMissing';

interface DdEpisode {
    depthPct: number;
    durationDays: number;
    recovered: boolean;
    recoveryDays: null | number;
}

interface DrawdownDurationPanelProperties {
    result: null | SimOutputs;
}

interface RecoveryRow {
    ddPct: number;
    near: boolean;
    recovery: number;
}

const RECOVERY_DRAWDOWNS = [5, 10, 15, 20, 25, 33] as const;

export default function DrawdownDurationPanel({
    result,
}: DrawdownDurationPanelProperties) {
    const { format, t } = useText('propTools');
    const figures = useMemo(
        () => (result === null ? null : drawdownFigures(result)),
        [result],
    );

    if (result !== null && figures === null) {
        return (
            <EmptyState
                description={t('drawdownDuration.emptyDescription')}
                icon={ChartNoAxesColumn}
                size={EmptyStateSize.Compact}
                title={t('drawdownDuration.emptyTitle')}
            />
        );
    }

    const show = (write: (m: NonNullable<typeof figures>) => ReactNode) =>
        readyValue(figures, write);

    return (
        <div className="app-prop-calculator__drawdown-duration flex flex-col gap-5">
            <StatStrip
                isLoading={figures === null}
                items={[
                    {
                        caption: show((m) =>
                            benchCaption(
                                t('drawdownDuration.underwaterCaption'),
                                t(
                                    `drawdownDuration.underwaterBench.${underwaterBench(m.avgUnderwaterPct)}`,
                                ),
                            ),
                        ),
                        id: 'time-underwater',
                        label: t('drawdownDuration.underwater'),
                        pendingCaption: (
                            <SampledSentence
                                write={(sampled) =>
                                    benchCaption(
                                        t('drawdownDuration.underwaterCaption'),
                                        sampled(
                                            t(
                                                'drawdownDuration.underwaterBench.prolonged',
                                            ),
                                        ),
                                    )
                                }
                            />
                        ),
                        value: show((m) => format.percent(m.avgUnderwaterPct)),
                    },
                    {
                        caption: show((m) =>
                            t('drawdownDuration.episodesCaption', {
                                paths: String(m.sampleSize),
                                total: String(m.totalEpisodes),
                            }),
                        ),
                        id: 'episodes-per-path',
                        label: t('drawdownDuration.episodes'),
                        pendingCaption: (
                            <SampledSentence
                                write={(sampled) =>
                                    t('drawdownDuration.episodesCaption', {
                                        paths: sampled(String(SAMPLE_COUNT)),
                                        total: sampled(String(SAMPLE_COUNT)),
                                    })
                                }
                            />
                        ),
                        value: show((m) =>
                            format.number(m.avgEpisodesPerPath, 1),
                        ),
                    },
                    {
                        caption: show((m) => (
                            <>
                                {t.rich('drawdownDuration.avgDurationCaption', {
                                    value: () => (
                                        <ValueOrMissing
                                            reason={t(
                                                'missingReason.drawdownDuration',
                                            )}
                                            value={format.days(m.maxDuration)}
                                        />
                                    ),
                                })}
                            </>
                        )),
                        id: 'avg-duration',
                        label: t('drawdownDuration.avgDuration'),
                        value: show((m) => (
                            <ValueOrMissing
                                reason={t('missingReason.drawdownDuration')}
                                value={format.days(m.avgDuration)}
                            />
                        )),
                    },
                    {
                        ...knownCaption(t('drawdownDuration.avgDepthCaption')),
                        id: 'avg-depth',
                        label: t('drawdownDuration.avgDepth'),
                        value: show((m) => format.percent(m.avgDepth)),
                    },
                    {
                        caption: show((m) =>
                            benchCaption(
                                t('drawdownDuration.avgRecoveryCaption'),
                                m.recoveredEpisodes > 0
                                    ? t(
                                          `drawdownDuration.recoveryTimeBench.${recoveryTimeBench(m.avgRecovery)}`,
                                      )
                                    : null,
                            ),
                        ),
                        id: 'avg-recovery',
                        label: t('drawdownDuration.avgRecovery'),
                        pendingCaption: (
                            <SampledSentence
                                write={(sampled) =>
                                    benchCaption(
                                        t(
                                            'drawdownDuration.avgRecoveryCaption',
                                        ),
                                        sampled(
                                            t(
                                                'drawdownDuration.recoveryTimeBench.moderate',
                                            ),
                                        ),
                                    )
                                }
                            />
                        ),
                        value: show((m) => (
                            <ValueOrMissing
                                reason={t('missingReason.drawdownDuration')}
                                value={format.days(m.avgRecovery)}
                            />
                        )),
                    },
                    {
                        ...knownCaption(t('drawdownDuration.vShapeCaption')),
                        id: 'v-shape',
                        label: t('drawdownDuration.vShape'),
                        value: show((m) => format.percent(m.vShapePct)),
                    },
                ]}
            />

            <div className="flex flex-col gap-3">
                <PanelSubheading>
                    {t('drawdownDuration.recoveryTax')}
                </PanelSubheading>
                <RecoveryTaxTable avgDepth={figures?.avgDepth ?? null} />
            </div>
        </div>
    );
}

function analyzeDrawdownCurve(
    falls: readonly number[],
    accountSize: number,
): {
    episodes: DdEpisode[];
    underwaterPct: number;
} {
    if (falls.length === 0) return { episodes: [], underwaterPct: 0 };

    let start: null | number = null;
    let lowest = 0;
    let lowestIndex = 0;
    let underwaterDays = 0;
    const episodes: DdEpisode[] = [];

    for (const [index, fall] of falls.entries()) {
        if (fall < 0) {
            underwaterDays++;
            start ??= index;
            if (fall < lowest) {
                lowest = fall;
                lowestIndex = index;
            }
        } else if (start !== null) {
            episodes.push({
                depthPct: -lowest / accountSize,
                durationDays: index - start,
                recovered: true,
                recoveryDays: index - lowestIndex,
            });
            start = null;
            lowest = 0;
        }
    }

    if (start !== null) {
        episodes.push({
            depthPct: -lowest / accountSize,
            durationDays: falls.length - start,
            recovered: false,
            recoveryDays: null,
        });
    }

    return {
        episodes,
        underwaterPct: underwaterDays / falls.length,
    };
}

function drawdownFigures({
    accountSize,
    sampleDrawdownCurves: curves,
}: Pick<SimOutputs, 'accountSize' | 'sampleDrawdownCurves'>) {
    if (curves.length === 0) return null;

    const allEpisodes: DdEpisode[] = [];
    const underwaterPcts: number[] = [];
    const recoveryTimes: number[] = [];
    const episodesPerPath: number[] = [];
    let vShapeCount = 0;
    let totalWithEpisodes = 0;

    for (const curve of curves) {
        const { episodes, underwaterPct } = analyzeDrawdownCurve(
            curve,
            accountSize,
        );
        underwaterPcts.push(underwaterPct);
        episodesPerPath.push(episodes.length);
        allEpisodes.push(...episodes);
        const recovery = tallyRecoveredEpisodes(episodes);
        recoveryTimes.push(...recovery.recoveryTimes);
        vShapeCount += recovery.vShapeCount;
        totalWithEpisodes += recovery.totalWithEpisodes;
    }

    const durations = allEpisodes.map((episode) => episode.durationDays);
    const depths = allEpisodes.map((episode) => episode.depthPct);

    return {
        avgDepth: mean(depths),
        avgDuration: mean(durations),
        avgEpisodesPerPath: mean(episodesPerPath),
        avgRecovery: mean(recoveryTimes),
        avgUnderwaterPct: mean(underwaterPcts),
        maxDuration: durations.length > 0 ? Math.max(...durations) : 0,
        recoveredEpisodes: totalWithEpisodes,
        sampleSize: curves.length,
        totalEpisodes: allEpisodes.length,
        vShapePct: totalWithEpisodes > 0 ? vShapeCount / totalWithEpisodes : 0,
    };
}

function RecoveryTaxTable({ avgDepth }: { avgDepth: null | number }) {
    const { format, t } = useText('propTools');
    const rows = useMemo<RecoveryRow[]>(
        () =>
            RECOVERY_DRAWDOWNS.map((ddPct) => ({
                ddPct,
                near:
                    avgDepth !== null &&
                    avgDepth * 100 >= ddPct - 2 &&
                    avgDepth * 100 <= ddPct + 2,
                recovery: ddPct / (100 - ddPct),
            })),
        [avgDepth],
    );
    const columns = useMemo<DataTableColumn<RecoveryRow>[]>(
        () => [
            {
                accessorFn: (r) => r.ddPct,
                cell: ({ row }) => (
                    <CaptionedFigure
                        caption={
                            row.original.near
                                ? t('drawdownDuration.nearAverage')
                                : null
                        }
                        figure={`-${row.original.ddPct}%`}
                    />
                ),
                header: t('drawdownDuration.drawdown'),
                id: 'dd',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (r) => r.recovery,
                cell: ({ row }) => format.percent(row.original.recovery),
                header: t('drawdownDuration.gainToBreakEven'),
                id: 'gain',
                meta: { kind: DataTableColumnKind.Number },
            },
        ],
        [format, t],
    );
    return (
        <DataTable<RecoveryRow>
            columns={columns}
            data={rows}
            initialSorting={[{ desc: false, id: 'dd' }]}
            kind={DataTableKind.Comparison}
            rowId={(r) => String(r.ddPct)}
            skeletonRows={RECOVERY_DRAWDOWNS.length}
            tableClassName="app-prop-calculator__recovery-tax-table tabular-nums"
        />
    );
}

function tallyRecoveredEpisodes(episodes: readonly DdEpisode[]): {
    recoveryTimes: number[];
    totalWithEpisodes: number;
    vShapeCount: number;
} {
    const recoveryTimes: number[] = [];
    let vShapeCount = 0;
    let totalWithEpisodes = 0;

    const recovered = episodes.filter(
        (episode): episode is DdEpisode & { recoveryDays: number } =>
            episode.recovered && episode.recoveryDays !== null,
    );

    for (const episode of recovered) {
        recoveryTimes.push(episode.recoveryDays);
        if (episode.recoveryDays < episode.durationDays * 0.4) {
            vShapeCount++;
        }

        totalWithEpisodes++;
    }

    return { recoveryTimes, totalWithEpisodes, vShapeCount };
}
