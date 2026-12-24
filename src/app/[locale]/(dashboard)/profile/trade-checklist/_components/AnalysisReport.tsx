'use client';

import { motion } from 'framer-motion';
import { BookmarkCheck, RotateCcw, Save } from 'lucide-react';
import { useState, useTransition } from 'react';

import type { StoredAssessment } from '~/lib/trading/storedAssessment';
import type {
    Answers,
    AssessmentResult,
    Recommendation,
    TradingPlanConfig,
} from '~/lib/trading/types';

import {
    expectancyStat,
    outcomeCount,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/analytics/outcomeStats';
import { reportActionFailure } from '~/components/reportActionFailure';
import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { saveAssessment } from '~/lib/trading/actions';
import { type OutcomeTally } from '~/lib/trading/analytics';
import { readAssessmentText } from '~/lib/trading/AssessmentText';
import { weightCategories } from '~/lib/trading/defaults';
import { cn } from '~/lib/utilities';

import {
    ComponentScoreMeter,
    ComponentScoresNotScored,
    hasScoredComponents,
} from './ComponentScores';
import { OutcomeDialog } from './OutcomeDialog';
import { ReasonListPanel } from './ReasonListPanel';

export interface ReportPlan {
    readonly config: TradingPlanConfig;
    readonly id: null | string;
    readonly name: string;
}

const RECOMMENDATION_TONE: Record<Recommendation, StatusTone> = {
    'hard-skip': StatusTone.Fail,
    marginal: StatusTone.Warn,
    skip: StatusTone.Fail,
    'strong-take': StatusTone.Pass,
    take: StatusTone.Pass,
};

export function AnalysisReport({
    answers,
    comparable,
    history,
    onRestart,
    onSaved,
    plan,
    result,
    savedId,
}: {
    answers: Answers;
    comparable: OutcomeTally;
    history: StoredAssessment[];
    onRestart: () => void;
    onSaved: (id: string) => void;
    plan: ReportPlan;
    result: AssessmentResult;
    savedId: null | string;
}) {
    const { format, t } = useText('tradeChecklist');
    const [savePending, startSave] = useTransition();
    const [outcomeOpen, setOutcomeOpen] = useState(false);

    const dollars =
        answers.context.accountType === 'funded'
            ? plan.config.risk.fundedDollars
            : plan.config.risk.evalDollars;
    const recommendedDollars = Math.round(
        dollars * result.suggestedSizeMultiplier,
    );

    const isRiskAllowed = result.suggestedSizeMultiplier > 0;

    const persist = (onComplete?: () => void) => {
        if (savedId) {
            onComplete?.();
            return;
        }
        startSave(async () => {
            try {
                const { id } = await saveAssessment({
                    answers,
                    planId: plan.id,
                    planSnapshot: plan.config,
                    result,
                });
                onSaved(id);
                onComplete?.();
            } catch (error) {
                reportActionFailure(error, t('report.saveFailed'));
            }
        });
    };

    return (
        <motion.div
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                'app-trade-checklist__analysis-report',
                'flex flex-col gap-6',
            )}
            initial={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25 }}
        >
            <Card className="overflow-hidden">
                <CardContent className="grid gap-8 md:grid-cols-[auto_1fr]">
                    <div className="flex flex-col items-center justify-center">
                        <motion.div
                            animate={{ opacity: 1, scale: 1 }}
                            className="type-display-section text-ink"
                            initial={{ opacity: 0, scale: 0.6 }}
                            transition={{ stiffness: 200, type: 'spring' }}
                        >
                            {result.grade}
                        </motion.div>
                        <div className="mt-2 font-mono text-sm text-muted-foreground">
                            {format.decimal(result.score, 1, 1)} / 100
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col items-start gap-3">
                            <Badge className="text-sm uppercase">
                                {t(
                                    `labels.recommendations.${result.recommendation}`,
                                )}
                            </Badge>
                            <StatusRow
                                className="w-full"
                                detail={t('report.planRisk', {
                                    plan: plan.name,
                                    risk: format.wholeOrCentsCurrency(dollars),
                                })}
                                title={recommendationHeadline(
                                    { format, t },
                                    result.recommendation,
                                    recommendedDollars,
                                    dollars,
                                )}
                                tone={
                                    RECOMMENDATION_TONE[result.recommendation]
                                }
                            />
                        </div>

                        <StatStrip
                            items={[
                                {
                                    caption: isRiskAllowed
                                        ? t('report.shareOfRisk', {
                                              share: format.percent(
                                                  result.suggestedSizeMultiplier,
                                                  0,
                                              ),
                                          })
                                        : t('report.doNotTrade'),
                                    id: 'recommended-risk',
                                    label: t('report.recommendedRisk'),
                                    value: format.currency(recommendedDollars),
                                },
                            ]}
                            size={StatStripSize.Large}
                        />

                        {result.redFlags.map((flag, index) => (
                            <StatusRow
                                key={index}
                                title={readAssessmentText({ t }, flag)}
                                tone={
                                    isRiskAllowed
                                        ? StatusTone.Warn
                                        : StatusTone.Fail
                                }
                            />
                        ))}
                    </div>
                </CardContent>
            </Card>

            <ToolPanel
                contentClassName="grid gap-4 md:grid-cols-2"
                title={t('report.scorecard')}
            >
                {hasScoredComponents(result.componentScores) ? (
                    weightCategories({ t }).map(({ hint, key, label }) => (
                        <div
                            className="flex flex-col gap-1.5 rounded-lg border border-border/60 p-3"
                            key={key}
                        >
                            <ComponentScoreMeter
                                label={label}
                                score={result.componentScores[key]}
                            />
                            <p className="m-0 text-xs text-muted-foreground">
                                {readAssessmentText(
                                    { t },
                                    result.componentScores[key].note,
                                ) || hint}
                            </p>
                        </div>
                    ))
                ) : (
                    <div className="md:col-span-2">
                        <ComponentScoresNotScored />
                    </div>
                )}
            </ToolPanel>

            <div className="grid gap-4 md:grid-cols-2">
                <ReasonListPanel
                    className="app-trade-checklist__strengths"
                    emptyText={t('report.strengthsEmpty')}
                    items={result.strengths}
                    title={t('report.whyTake')}
                />

                <ReasonListPanel
                    className="app-trade-checklist__weaknesses"
                    emptyText={t('report.weaknessesEmpty')}
                    items={result.weaknesses}
                    title={t('report.whySkip')}
                />
            </div>

            {result.improvements.length > 0 && (
                <ReasonListPanel
                    items={result.improvements}
                    title={t('report.improvements')}
                />
            )}

            <ToolPanel title={t('report.hindsight', { grade: result.grade })}>
                {comparable.outcomes >= 3 ? (
                    <StatStrip
                        items={[
                            {
                                caption: t('report.withR', {
                                    count: comparable.withR,
                                }),
                                id: 'sample',
                                label: t('report.sample'),
                                value: String(comparable.outcomes),
                            },
                            {
                                id: 'win-rate',
                                label: t('shared.winRate'),
                                value: format.percent(comparable.winRate, 0),
                            },
                            expectancyStat({ format, t }, comparable),
                        ]}
                    />
                ) : (
                    <StatusRow
                        detail={t('report.hindsightMissingDetail')}
                        title={t('report.hindsightMissing', {
                            outcomes: outcomeCount(t, comparable.outcomes),
                        })}
                        tone={StatusTone.Neutral}
                    />
                )}
            </ToolPanel>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-4">
                <Button onClick={onRestart} variant="ghost">
                    <RotateCcw data-icon="inline-start" />
                    {t('report.restart')}
                </Button>
                {savedId ? (
                    <>
                        <Button disabled variant="outline">
                            <BookmarkCheck data-icon="inline-start" />
                            {t('report.saved')}
                        </Button>
                        <Button onClick={() => setOutcomeOpen(true)}>
                            {t('report.recordOutcome')}
                        </Button>
                    </>
                ) : (
                    <>
                        <Button
                            disabled={savePending}
                            onClick={() => persist()}
                            variant="outline"
                        >
                            <Save data-icon="inline-start" />
                            {t('report.save')}
                        </Button>
                        <Button
                            disabled={savePending}
                            onClick={() => persist(() => setOutcomeOpen(true))}
                        >
                            {t('report.saveAndRecord')}
                        </Button>
                    </>
                )}
            </div>

            {savedId && (
                <OutcomeDialog
                    assessmentId={savedId}
                    onOpenChange={setOutcomeOpen}
                    open={outcomeOpen}
                    saved={history.find((row) => row.id === savedId) ?? null}
                />
            )}
        </motion.div>
    );
}

function recommendationHeadline(
    { format, t }: TextContext<'tradeChecklist'>,
    rec: Recommendation,
    sized: number,
    base: number,
): string {
    switch (rec) {
        case 'hard-skip': {
            return t('report.headlines.hardSkip');
        }
        case 'marginal': {
            return sized === 0
                ? t('report.headlines.marginalSitOut')
                : t('report.headlines.marginal', {
                      base: format.wholeOrCentsCurrency(base),
                      sized: format.currency(sized),
                  });
        }
        case 'skip': {
            return t('report.headlines.skip');
        }
        case 'strong-take': {
            return t('report.headlines.strongTake', {
                sized: format.currency(sized),
            });
        }
        case 'take': {
            return t('report.headlines.take', {
                sized: format.currency(sized),
            });
        }
    }
}
