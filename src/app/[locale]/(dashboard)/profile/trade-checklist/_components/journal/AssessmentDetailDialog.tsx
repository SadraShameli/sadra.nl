'use client';

import { Check, X } from 'lucide-react';
import { Fragment, type ReactNode, useState } from 'react';

import type { StoredAssessment } from '~/lib/trading/storedAssessment';

import { recommendationLabel } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AssessmentBadges';
import {
    ComponentScoreMeter,
    ComponentScoresNotScored,
    hasScoredComponents,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/ComponentScores';
import { OutcomeDialog } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/OutcomeDialog';
import { ReasonList } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/ReasonListPanel';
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
import { ScrollArea } from '~/components/ui/scroll-area';
import { Separator } from '~/components/ui/separator';
import { useText } from '~/lib/i18n/useText';
import { weightCategories } from '~/lib/trading/defaults';
import { hasUnreadableDetails } from '~/lib/trading/storedAssessment';
import { cn } from '~/lib/utilities';

interface AssessmentDetailDialogProperties {
    onClose: () => void;
    row: null | StoredAssessment;
}

interface DialogSection {
    readonly content: ReactNode;
    readonly key: string;
    readonly title: string;
}

export function AssessmentDetailDialog({
    onClose,
    row,
}: AssessmentDetailDialogProperties) {
    const { format, t } = useText('tradeChecklist');
    const [isOutcomeOpen, setIsOutcomeOpen] = useState(false);

    if (!row) return null;

    const { answers, result } = row;
    const windowLabel = row.planSnapshot.windows.find(
        (w) => w.id === answers.context?.windowId,
    )?.label;
    const isPartial = hasUnreadableDetails(row);
    const isScored = hasScoredComponents(result.componentScores);
    const deviations = row.executionDeviations ?? [];
    const hasExecution =
        row.actualRiskTaken !== null ||
        row.followedPlan !== null ||
        deviations.length > 0;

    const sections: DialogSection[] = [
        ...(row.outcome === null
            ? []
            : [
                  {
                      content: (
                          <>
                              <p className="m-0 text-sm">
                                  {t(`labels.outcomes.${row.outcome}`)}
                                  {typeof row.outcomeR === 'number' &&
                                      ` · ${format.r(row.outcomeR)}`}
                              </p>
                              {row.outcomeNotes && (
                                  <p className="m-0 text-sm text-muted-foreground">
                                      {row.outcomeNotes}
                                  </p>
                              )}
                          </>
                      ),
                      key: 'outcome',
                      title: t('shared.outcome'),
                  },
              ]),
        ...(hasExecution
            ? [
                  {
                      content: (
                          <>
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
        ...(isPartial && !isScored
            ? []
            : [
                  {
                      content: isScored ? (
                          <div className="grid gap-x-6 gap-y-3 md:grid-cols-2">
                              {weightCategories({ t }).map(({ key, label }) => {
                                  const score = result.componentScores[key];
                                  return (
                                      score && (
                                          <ComponentScoreMeter
                                              key={key}
                                              label={label}
                                              score={score}
                                          />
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
        ...reasonSection('red-flags', t('journal.redFlags'), result.redFlags),
        ...reasonSection('strengths', t('journal.strengths'), result.strengths),
        ...reasonSection(
            'weaknesses',
            t('journal.weaknesses'),
            result.weaknesses,
        ),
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
    ];

    return (
        <Dialog onOpenChange={(open) => !open && onClose()} open>
            <DialogContent
                className={cn(
                    'app-trade-checklist__assessment-dialog',
                    'max-h-[90vh] sm:max-w-2xl',
                )}
            >
                <DialogHeader className="gap-2 pr-10">
                    <DialogTitle className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
                        <span className="font-serif text-3xl">{row.grade}</span>
                        <span className="font-mono text-sm text-muted-foreground">
                            {format.decimal(row.score, 1, 1)} / 100
                        </span>
                        <Badge>
                            {recommendationLabel(t, row.recommendation)}
                        </Badge>
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                        {format.dateTime(row.createdAt)}
                        {windowLabel && ` · ${windowLabel}`}
                        {answers.context &&
                            ` · ${t(`labels.accountTypes.${answers.context.accountType}`)}`}
                    </DialogDescription>
                </DialogHeader>

                {isPartial && (
                    <StatusRow
                        detail={t('journal.partialDetail')}
                        title={t('journal.partialTitle')}
                        tone={StatusTone.Warn}
                    />
                )}
                <ScrollArea className="max-h-[70vh]">
                    <div className="flex flex-col gap-4 pr-3">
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
                </ScrollArea>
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

function reasonSection(
    key: string,
    title: string,
    items: readonly string[],
): DialogSection[] {
    return items.length === 0
        ? []
        : [{ content: <ReasonList items={items} />, key, title }];
}
