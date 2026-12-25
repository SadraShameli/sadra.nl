'use client';

import { Check, X } from 'lucide-react';
import { Fragment, type ReactNode, useState } from 'react';

import type { StoredAssessment } from '~/lib/trading/storedAssessment';

import {
    MENTAL_FLAGS,
    recommendationLabel,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AssessmentBadges';
import {
    ComponentScoreMeter,
    ComponentScoresNotScored,
    hasScoredComponents,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/ComponentScores';
import { OutcomeDialog } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/OutcomeDialog';
import {
    ReasonKind,
    ReasonList,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/ReasonListPanel';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog';
import { Separator } from '~/components/ui/separator';
import { useText } from '~/lib/i18n/useText';
import { readAssessmentText } from '~/lib/trading/AssessmentText';
import { weightCategories } from '~/lib/trading/defaults';
import { explainedResult } from '~/lib/trading/explainedResult';
import { planDateTime } from '~/lib/trading/planTime';
import { hasUnreadableDetails } from '~/lib/trading/storedAssessment';
import { cn } from '~/lib/utilities';

interface AssessmentDetailDialogProperties {
    onClose: () => void;
    planName?: string;
    row: null | StoredAssessment;
}

interface DialogSection {
    readonly content: ReactNode;
    readonly key: string;
    readonly title: string;
}

export function AssessmentDetailDialog({
    onClose,
    planName,
    row,
}: AssessmentDetailDialogProperties) {
    const { format, t } = useText('tradeChecklist');
    const [isOutcomeOpen, setIsOutcomeOpen] = useState(false);

    if (!row) return null;

    const { answers } = row;
    const result = explainedResult(row);
    const windowLabel = row.planSnapshot.windows.find(
        (w) => w.id === answers.context?.windowId,
    )?.label;
    const isPartial = hasUnreadableDetails(row);
    const isScored = hasScoredComponents(result.componentScores);
    const isRuledOut = !isScored && result.redFlags.length > 0;
    const deviations = row.executionDeviations ?? [];
    const mentalFlags = MENTAL_FLAGS.filter(
        (flag) => answers.mental?.[flag] === true,
    );
    const plannedRisk = plannedRiskOf(row);
    const hasExecution =
        plannedRisk !== null ||
        row.actualRiskTaken !== null ||
        row.followedPlan !== null ||
        deviations.length > 0;

    const sections: DialogSection[] = [
        {
            content: (
                <>
                    <p className="m-0 text-sm">
                        {t(
                            row.outcome === null
                                ? 'journal.outcomeOpen'
                                : `labels.outcomes.${row.outcome}`,
                        )}
                        {typeof row.outcomeR === 'number' &&
                            ` · ${format.r(row.outcomeR, 1)}`}
                    </p>
                    {row.outcomeNotes && (
                        <p className="m-0 text-sm whitespace-pre-wrap text-muted-foreground">
                            {row.outcomeNotes}
                        </p>
                    )}
                </>
            ),
            key: 'outcome',
            title: t('shared.outcome'),
        },
        ...(answers.finals?.notes
            ? [
                  {
                      content: (
                          <p className="m-0 text-sm whitespace-pre-wrap text-muted-foreground">
                              {answers.finals.notes}
                          </p>
                      ),
                      key: 'notes',
                      title: t('shared.notes'),
                  },
              ]
            : []),
        ...(hasExecution
            ? [
                  {
                      content: (
                          <>
                              {plannedRisk !== null && (
                                  <p className="m-0 text-sm">
                                      {t('report.normalRisk', {
                                          risk: format.wholeOrCentsCurrency(
                                              plannedRisk,
                                          ),
                                      })}
                                  </p>
                              )}
                              {row.actualRiskTaken !== null && (
                                  <p className="m-0 text-sm">
                                      {t('journal.risked', {
                                          amount: format.wholeOrCentsCurrency(
                                              row.actualRiskTaken,
                                          ),
                                      })}
                                  </p>
                              )}
                              {row.followedPlan !== null && (
                                  <p className="m-0 flex items-center gap-1.5 text-sm">
                                      {row.followedPlan ? (
                                          <Check
                                              aria-hidden
                                              className="size-4 text-ink-muted"
                                          />
                                      ) : (
                                          <X
                                              aria-hidden
                                              className="size-4 text-ink-muted"
                                          />
                                      )}
                                      {t(
                                          row.followedPlan
                                              ? 'analytics.followedPlan'
                                              : 'journal.deviatedFromPlan',
                                      )}
                                  </p>
                              )}
                              {deviations.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                      {deviations.map((d) => (
                                          <Badge key={d}>
                                              {t(`labels.deviations.${d}`)}
                                          </Badge>
                                      ))}
                                  </div>
                              )}
                          </>
                      ),
                      key: 'execution',
                      title: t('journal.execution'),
                  },
              ]
            : []),
        ...(!isScored && (isPartial || isRuledOut)
            ? []
            : [
                  {
                      content: isScored ? (
                          <div className="grid gap-x-6 gap-y-3 md:grid-cols-2">
                              {weightCategories({ t }).map(({ key, label }) => {
                                  const score = result.componentScores[key];
                                  return (
                                      score && (
                                          <div
                                              className="flex flex-col gap-1.5"
                                              key={key}
                                          >
                                              <ComponentScoreMeter
                                                  label={label}
                                                  score={score}
                                              />
                                              <p className="m-0 text-xs text-pretty text-muted-foreground">
                                                  {readAssessmentText(
                                                      { t },
                                                      score.note,
                                                  )}
                                              </p>
                                          </div>
                                      )
                                  );
                              })}
                          </div>
                      ) : (
                          <ComponentScoresNotScored />
                      ),
                      key: 'components',
                      title: t('journal.componentScores'),
                  },
              ]),
        ...reasonSection(
            ReasonKind.Warning,
            t('journal.redFlags'),
            result.redFlags,
        ),
        ...(isRuledOut && mentalFlags.length > 0
            ? [
                  {
                      content: (
                          <p className="m-0 text-sm">
                              {mentalFlags
                                  .map((flag) =>
                                      t(`labels.mentalFlags.${flag}`),
                                  )
                                  .join(', ')}
                          </p>
                      ),
                      key: 'mental',
                      title: t('journal.mentalFlags'),
                  },
              ]
            : []),
        ...reasonSection(
            ReasonKind.Strength,
            t('journal.strengths'),
            result.strengths,
        ),
        ...reasonSection(
            ReasonKind.Weakness,
            t('journal.weaknesses'),
            isRuledOut ? [] : result.weaknesses,
        ),
        ...reasonSection(
            ReasonKind.Improvement,
            t('report.improvements'),
            'improvements' in result ? result.improvements : [],
        ),
    ];

    return (
        <Dialog onOpenChange={(open) => !open && onClose()} open>
            <DialogContent
                className={cn(
                    'app-trade-checklist__assessment-dialog',
                    'sm:max-w-2xl',
                )}
            >
                <DialogHeader>
                    <DialogTitle className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
                        <span className="font-serif text-3xl">{row.grade}</span>
                        <span className="text-sm text-muted-foreground tabular-nums">
                            {format.score(row.score)}
                        </span>
                        <Badge>
                            {recommendationLabel(t, row.recommendation)}
                        </Badge>
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                        {planDateTime(format, row.createdAt)}
                        {windowLabel && ` · ${windowLabel}`}
                        {answers.context &&
                            ` · ${t(`labels.accountTypes.${answers.context.accountType}`)}`}
                        {planName !== undefined && ` · ${planName}`}
                    </DialogDescription>
                </DialogHeader>

                {isPartial && (
                    <StatusRow
                        detail={t('journal.partialDetail')}
                        title={t('journal.partialTitle')}
                        tone={StatusTone.Warn}
                    />
                )}
                <div className="flex flex-col gap-4">
                    {sections.map((section, index) => (
                        <Fragment key={section.key}>
                            {index > 0 && <Separator />}
                            <section className="flex flex-col gap-2">
                                <PanelSubheading>
                                    {section.title}
                                </PanelSubheading>
                                {section.content}
                            </section>
                        </Fragment>
                    ))}
                </div>
                <DialogFooter>
                    <Button
                        onClick={() => setIsOutcomeOpen(true)}
                        type="button"
                    >
                        {t(
                            row.outcome === null
                                ? 'report.recordOutcome'
                                : 'journal.editOutcome',
                        )}
                    </Button>
                </DialogFooter>
                <OutcomeDialog
                    assessmentId={row.id}
                    onOpenChange={setIsOutcomeOpen}
                    open={isOutcomeOpen}
                    saved={row}
                />
            </DialogContent>
        </Dialog>
    );
}

function plannedRiskOf(row: StoredAssessment): null | number {
    if (hasUnreadableDetails(row)) return null;
    const { evalDollars, fundedDollars } = row.planSnapshot.risk;
    return row.answers.context.accountType === 'funded'
        ? fundedDollars
        : evalDollars;
}

function reasonSection(
    kind: ReasonKind,
    title: string,
    items: readonly string[],
): DialogSection[] {
    return items.length === 0
        ? []
        : [
              {
                  content: <ReasonList items={items} kind={kind} />,
                  key: kind,
                  title,
              },
          ];
}
