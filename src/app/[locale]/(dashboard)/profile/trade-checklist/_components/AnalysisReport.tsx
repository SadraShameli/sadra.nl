'use client';

import { motion } from 'framer-motion';
import { Pencil, RotateCcw } from 'lucide-react';
import { type ReactNode, useState, useTransition } from 'react';

import type { StoredAssessment } from '~/lib/trading/storedAssessment';
import type {
    Answers,
    AssessmentResult,
    TradingPlanConfig,
} from '~/lib/trading/types';

import { SaveBar } from '~/components/dashboard';
import {
    useAskBeforeLosingChanges,
    useBlockNavigationWhile,
} from '~/components/NavigationBlocker';
import { reportActionFailure } from '~/components/reportActionFailure';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { saveAssessment } from '~/lib/trading/actions';
import { type OutcomeTally } from '~/lib/trading/analytics';
import { readAssessmentText } from '~/lib/trading/AssessmentText';
import { weightCategories } from '~/lib/trading/defaults';

import { expectancyStat } from './analytics/outcomeStats';
import { ChecklistFrame } from './ChecklistFrame';
import { ComponentScoreMeter, hasScoredComponents } from './ComponentScores';
import { OutcomeDialog } from './OutcomeDialog';
import { ReasonKind, ReasonList, ReasonListPanel } from './ReasonListPanel';

export interface ReportPlan {
    readonly config: TradingPlanConfig;
    readonly id: null | string;
    readonly name: string;
}

const MIN_COMPARABLE_OUTCOMES = 3;

export function AnalysisReport({
    answers,
    aside,
    comparable,
    history,
    onChangeAnswers,
    onRestart,
    onSaved,
    plan,
    result,
    savedId,
}: {
    readonly answers: Answers;
    readonly aside?: ReactNode;
    readonly comparable: OutcomeTally;
    readonly history: readonly StoredAssessment[];
    readonly onChangeAnswers: () => void;
    readonly onRestart: () => void;
    readonly onSaved: (id: string) => void;
    readonly plan: ReportPlan;
    readonly result: AssessmentResult;
    readonly savedId: null | string;
}) {
    const text = useText('tradeChecklist');
    const { format, t } = text;
    const [isSaving, startSave] = useTransition();
    const [isOutcomeOpen, setIsOutcomeOpen] = useState(false);
    const askBeforeLosing = useAskBeforeLosingChanges();
    useBlockNavigationWhile(savedId === null);

    const saved = history.find(({ id }) => id === savedId) ?? null;
    const planDollars =
        answers.context.accountType === 'funded'
            ? plan.config.risk.fundedDollars
            : plan.config.risk.evalDollars;
    const isScored = hasScoredComponents(result.componentScores);

    const save = (onDone?: () => void) => {
        startSave(async () => {
            try {
                const { id } = await saveAssessment({
                    answers,
                    planId: plan.id,
                    planSnapshot: plan.config,
                    result,
                });
                onSaved(id);
                onDone?.();
            } catch (error) {
                reportActionFailure(error, t('report.saveFailed'));
            }
        });
    };

    return (
        <ChecklistFrame
            aside={aside}
            bar={
                savedId === null ? (
                    <SaveBar
                        cancel={
                            <Button
                                disabled={isSaving}
                                onClick={() => save()}
                                type="button"
                                variant="outline"
                            >
                                {t('report.save')}
                            </Button>
                        }
                        note={t('report.unsaved')}
                        save={
                            <Button
                                disabled={isSaving}
                                onClick={() =>
                                    save(() => setIsOutcomeOpen(true))
                                }
                                type="button"
                            >
                                {t('report.saveAndRecord')}
                            </Button>
                        }
                    />
                ) : (
                    <SaveBar
                        message={t('report.saved')}
                        save={
                            <Button
                                onClick={() => setIsOutcomeOpen(true)}
                                type="button"
                            >
                                {t(
                                    saved?.outcome == null
                                        ? 'report.recordOutcome'
                                        : 'outcome.edit',
                                )}
                            </Button>
                        }
                    />
                )
            }
            view="result"
        >
            <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="app-trade-checklist__analysis-report flex flex-col gap-6"
                initial={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.25 }}
            >
                <Card>
                    <CardContent className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-6 gap-y-4">
                        <div>
                            <p className="m-0 font-serif text-5xl/none text-ink">
                                {result.grade}
                            </p>
                            <p className="m-0 mt-2 text-sm text-ink-muted tabular-nums">
                                {format.score(result.score)}
                            </p>
                        </div>
                        <div className="flex min-w-0 flex-col items-start gap-3">
                            <ToolSectionHeading>
                                {adviceText(text, result, planDollars)}
                            </ToolSectionHeading>
                            {result.redFlags.length > 0 && (
                                <ReasonList
                                    items={result.redFlags}
                                    kind={ReasonKind.Warning}
                                />
                            )}
                            <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
                                <span className="wrap-anywhere">
                                    {t('report.plan', { plan: plan.name })}
                                </span>
                                <span className="whitespace-nowrap">
                                    {t('report.normalRisk', {
                                        risk: format.wholeOrCentsCurrency(
                                            planDollars,
                                        ),
                                    })}
                                </span>
                            </p>
                        </div>
                        <div className="flex gap-2 max-md:col-span-2 max-md:flex-col md:col-start-2">
                            {savedId === null && (
                                <Button
                                    disabled={isSaving}
                                    onClick={onChangeAnswers}
                                    size="sm"
                                    type="button"
                                    variant="outline"
                                >
                                    <Pencil />
                                    {t('report.changeAnswers')}
                                </Button>
                            )}
                            <Button
                                disabled={isSaving}
                                onClick={() => askBeforeLosing(onRestart)}
                                size="sm"
                                type="button"
                                variant="outline"
                            >
                                <RotateCcw />
                                {t('report.restart')}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {isScored && (
                    <ToolPanel title={t('report.scorecard')}>
                        <ul className="m-0 grid list-none gap-x-8 p-0 md:grid-cols-2">
                            {weightCategories({ t }).map(
                                ({ hint, key, label }) => (
                                    <li
                                        className="flex flex-col gap-1.5 border-t border-line py-3 first:border-t-0 md:nth-2:border-t-0"
                                        key={key}
                                    >
                                        <ComponentScoreMeter
                                            info={hint}
                                            label={label}
                                            score={result.componentScores[key]}
                                        />
                                        <p className="m-0 text-xs text-pretty text-ink-muted">
                                            {readAssessmentText(
                                                { t },
                                                result.componentScores[key]
                                                    .note,
                                            )}
                                        </p>
                                    </li>
                                ),
                            )}
                        </ul>
                    </ToolPanel>
                )}

                {isScored && (
                    <div className="grid items-start gap-6 md:has-[>:nth-child(2)]:grid-cols-2">
                        {result.strengths.length > 0 && (
                            <ReasonListPanel
                                className="app-trade-checklist__strengths"
                                items={result.strengths}
                                kind={ReasonKind.Strength}
                                title={t('report.whyTake')}
                            />
                        )}
                        {result.weaknesses.length > 0 && (
                            <ReasonListPanel
                                className="app-trade-checklist__weaknesses"
                                items={result.weaknesses}
                                kind={ReasonKind.Weakness}
                                title={t('report.whySkip')}
                            />
                        )}
                    </div>
                )}

                {result.improvements.length > 0 && (
                    <ReasonListPanel
                        items={result.improvements}
                        kind={ReasonKind.Improvement}
                        title={t(
                            isScored ? 'report.improvements' : 'report.whatNow',
                        )}
                    />
                )}

                {comparable.outcomes >= MIN_COMPARABLE_OUTCOMES ? (
                    <ToolPanel
                        description={
                            comparable.withR === comparable.outcomes
                                ? t('report.comparableAll', {
                                      count: comparable.outcomes,
                                  })
                                : t('report.comparable', {
                                      count: comparable.outcomes,
                                      withR: comparable.withR,
                                  })
                        }
                        title={t('report.hindsight', {
                            grade: result.grade,
                        })}
                    >
                        <StatStrip
                            items={[
                                {
                                    id: 'win-rate',
                                    label: t('shared.winRate'),
                                    value: format.percent(comparable.winRate),
                                },
                                {
                                    ...expectancyStat(text, comparable),
                                    caption: undefined,
                                },
                            ]}
                        />
                    </ToolPanel>
                ) : (
                    <ToolPanel
                        title={t('report.hindsight', {
                            grade: result.grade,
                        })}
                    >
                        <EmptyState
                            size={EmptyStateSize.Compact}
                            title={t('report.hindsightMissing', {
                                count: comparable.outcomes,
                                needed: MIN_COMPARABLE_OUTCOMES,
                            })}
                        />
                    </ToolPanel>
                )}
            </motion.div>

            {savedId !== null && (
                <OutcomeDialog
                    assessmentId={savedId}
                    onOpenChange={setIsOutcomeOpen}
                    open={isOutcomeOpen}
                    saved={saved}
                />
            )}
        </ChecklistFrame>
    );
}

function adviceText(
    { format, t }: TextContext<'tradeChecklist'>,
    {
        recommendation,
        suggestedSizeMultiplier,
    }: Pick<AssessmentResult, 'recommendation' | 'suggestedSizeMultiplier'>,
    planDollars: number,
): string {
    const sized = format.currency(
        Math.round(planDollars * suggestedSizeMultiplier),
    );
    switch (recommendation) {
        case 'hard-skip': {
            return t('report.headlines.hardSkip');
        }
        case 'marginal': {
            return suggestedSizeMultiplier === 0
                ? t('report.headlines.marginalSitOut')
                : t('report.headlines.marginal', {
                      base: format.wholeOrCentsCurrency(planDollars),
                      sized,
                  });
        }
        case 'skip': {
            return t('report.headlines.skip');
        }
        case 'strong-take': {
            return t('report.headlines.strongTake', { sized });
        }
        case 'take': {
            return t('report.headlines.take', { sized });
        }
    }
}
