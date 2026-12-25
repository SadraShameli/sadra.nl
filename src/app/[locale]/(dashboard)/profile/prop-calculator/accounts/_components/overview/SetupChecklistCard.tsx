import { CircleAlert, CircleCheck, CircleDashed, CircleX } from 'lucide-react';
import { memo } from 'react';

import { StepList, StepRow } from '~/components/dashboard';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Progress } from '~/components/ui/progress';
import { Skeleton, SkeletonText } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';

import { type SetupChecklistCardModel, SetupRowStatus } from './overviewModel';
import { OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { SetupAccountsTable } from './SetupAccountsTable';

type SetupStepModel = SetupChecklistCardModel['steps'][number];

const OPEN_STATUSES: ReadonlySet<SetupRowStatus> = new Set([
    SetupRowStatus.Failed,
    SetupRowStatus.Missing,
    SetupRowStatus.NotChecked,
]);

export const SetupChecklistCard = memo(function SetupChecklistCard({
    model,
}: {
    readonly model: SetupChecklistCardModel;
}) {
    return (
        <OverviewPanel section={OverviewSectionId.Setup}>
            <SetupProgress model={model} />
            <SetupStepList steps={model.steps} />
        </OverviewPanel>
    );
});

export function SetupChecklistCompact({
    model,
}: {
    readonly model: SetupChecklistCardModel;
}) {
    const { t } = useText('propOverview');
    return (
        <section
            aria-labelledby="setup-checklist-compact"
            className="flex flex-col gap-3"
        >
            <div className="flex items-baseline justify-between gap-3">
                <PanelSubheading id="setup-checklist-compact">
                    {t('setup.finish')}
                </PanelSubheading>
                <SetupCount model={model} />
            </div>
            <SetupBar model={model} />
            <SetupStepList steps={model.steps} />
        </section>
    );
}

function SetupBar({ model }: { readonly model: SetupChecklistCardModel }) {
    const { t } = useText('propOverview');
    const percent =
        model.totalSteps === 0 ? 0 : (model.doneCount / model.totalSteps) * 100;
    return <Progress aria-label={t('setup.progressLabel')} value={percent} />;
}

function SetupCount({ model }: { readonly model: SetupChecklistCardModel }) {
    const { t } = useText('propOverview');
    return (
        <span className="text-xs text-muted-foreground tabular-nums">
            {t('setup.progress', {
                done: String(model.doneCount),
                total: String(model.totalSteps),
            })}
        </span>
    );
}

function SetupProgress({ model }: { readonly model: SetupChecklistCardModel }) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    if (isPending || model.isCounting) {
        return (
            <div aria-busy="true" className="flex flex-col gap-2">
                <span className="sr-only" role="status">
                    {t('setup.counting')}
                </span>
                <Skeleton aria-hidden className="h-4 w-28" />
                <Skeleton aria-hidden className="h-1.5 w-full" />
            </div>
        );
    }
    return (
        <div className="flex flex-col gap-2">
            <SetupCount model={model} />
            <SetupBar model={model} />
        </div>
    );
}

function SetupStepDetail({ step }: { readonly step: SetupStepModel }) {
    const isPending = useIsPagePending();
    if (isPending) return <SkeletonText className="w-56" />;
    return (
        <>
            {step.detail !== null && <p className="m-0">{step.detail}</p>}
            {step.status === SetupRowStatus.NotApplicable && (
                <p className="m-0">{step.statusLabel}</p>
            )}
        </>
    );
}

function SetupStepItem({ step }: { readonly step: SetupStepModel }) {
    const isPending = useIsPagePending();
    const isOpen = !isPending && OPEN_STATUSES.has(step.status);
    return (
        <StepRow
            action={
                isOpen ? (
                    <Button
                        asChild
                        size="sm"
                        variant={
                            step.status === SetupRowStatus.Missing
                                ? 'outline'
                                : 'ghost'
                        }
                    >
                        <Link href={step.href}>{step.actionLabel}</Link>
                    </Button>
                ) : undefined
            }
            detail={<SetupStepDetail step={step} />}
            icon={
                <StepIcon
                    status={isPending ? SetupRowStatus.NotChecked : step.status}
                />
            }
            title={
                <>
                    {!isPending && (
                        <span className="sr-only">{step.statusLabel}: </span>
                    )}
                    {step.label}
                </>
            }
        >
            {step.accounts.length > 0 && (
                <SetupAccountsTable accounts={step.accounts} />
            )}
            {step.items.length > 0 && (
                <ul className="flex flex-wrap gap-1.5 pl-7">
                    {step.items.map((item) => (
                        <li key={item.key}>
                            <Badge
                                asChild
                                className="font-medium hover:bg-accent"
                            >
                                <Link href={item.href}>{item.label}</Link>
                            </Badge>
                        </li>
                    ))}
                </ul>
            )}
        </StepRow>
    );
}

function SetupStepList({
    steps,
}: {
    readonly steps: readonly SetupStepModel[];
}) {
    return (
        <StepList>
            {steps.map((step) => (
                <SetupStepItem key={step.key} step={step} />
            ))}
        </StepList>
    );
}

function StepIcon({ status }: { readonly status: SetupRowStatus }) {
    const className = 'size-4 shrink-0';
    switch (status) {
        case SetupRowStatus.Done: {
            return <CircleCheck aria-hidden className={className} />;
        }
        case SetupRowStatus.Failed: {
            return <CircleX aria-hidden className={className} />;
        }
        case SetupRowStatus.Missing: {
            return <CircleAlert aria-hidden className={className} />;
        }
        case SetupRowStatus.NotApplicable:
        case SetupRowStatus.NotChecked: {
            return <CircleDashed aria-hidden className={className} />;
        }
    }
}
