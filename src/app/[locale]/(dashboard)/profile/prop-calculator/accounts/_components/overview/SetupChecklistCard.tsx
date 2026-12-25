import {
    CircleAlert,
    CircleCheck,
    CircleDashed,
    CircleX,
    Plus,
} from 'lucide-react';
import { memo } from 'react';

import { StepList, StepRow } from '~/components/dashboard';
import { useIsPagePending } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { Progress } from '~/components/ui/progress';
import { Skeleton, SkeletonText } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

import { type SetupChecklistCardModel, SetupRowStatus } from './overviewModel';
import { OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';

type SetupStepModel = SetupChecklistCardModel['steps'][number];

const LINK_CLASS = 'font-medium text-ink underline underline-offset-4';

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
        <section aria-labelledby="setup-checklist-compact">
            <ToolPanel
                actions={<SetupCount model={model} />}
                contentClassName="gap-3"
                title={t('setup.finish')}
                titleId="setup-checklist-compact"
            >
                <SetupBar model={model} />
                <SetupStepList steps={model.steps} />
            </ToolPanel>
        </section>
    );
}

function DoneSteps({ steps }: { readonly steps: readonly SetupStepModel[] }) {
    const { t } = useText('propOverview');
    if (steps.length === 0) return null;
    return (
        <StepRow
            detail={steps
                .map(({ detail, label }) =>
                    detail === null ? `${label}.` : `${label}: ${detail}.`,
                )
                .join(' ')}
            icon={<StepIcon status={SetupRowStatus.Done} />}
            title={t('setup.status.done')}
        />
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
    if (isPending) {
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

function SetupStepAction({
    isFirstBlocked,
    step,
}: {
    readonly isFirstBlocked: boolean;
    readonly step: SetupStepModel;
}) {
    const { t } = useText('propOverview');
    if (isFirstBlocked) {
        return (
            <Button asChild size="sm" variant="outline">
                <Link href={routes.propCalculator.accounts.new}>
                    <Plus aria-hidden />
                    {t('page.addAccount')}
                </Link>
            </Button>
        );
    }
    return (
        <Button asChild size="sm" variant="outline">
            <Link href={step.href}>{step.actionLabel}</Link>
        </Button>
    );
}

function SetupStepDetail({ step }: { readonly step: SetupStepModel }) {
    const isPending = useIsPagePending();
    if (isPending) return <SkeletonText className="w-56" />;
    const links = [...step.accounts, ...step.items];
    return (
        <>
            {step.detail !== null && <p className="m-0">{step.detail}</p>}
            {step.status === SetupRowStatus.NotApplicable && (
                <p className="m-0">{step.statusLabel}</p>
            )}
            {links.length > 0 && (
                <ul className="mt-1 flex flex-col gap-1">
                    {step.accounts.map((account) => (
                        <li key={account.key}>
                            <Link className={LINK_CLASS} href={account.href}>
                                {account.label}
                            </Link>
                            {account.note !== null && `: ${account.note}`}
                        </li>
                    ))}
                    {step.items.map((item) => (
                        <li key={item.key}>
                            <Link className={LINK_CLASS} href={item.href}>
                                {item.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}

function SetupStepItem({
    isFirstBlocked,
    step,
}: {
    readonly isFirstBlocked: boolean;
    readonly step: SetupStepModel;
}) {
    const isPending = useIsPagePending();
    const hasAction =
        !isPending && (isFirstBlocked || OPEN_STATUSES.has(step.status));
    return (
        <StepRow
            action={
                hasAction ? (
                    <SetupStepAction
                        isFirstBlocked={isFirstBlocked}
                        step={step}
                    />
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
                    {!isPending &&
                        step.status !== SetupRowStatus.NotApplicable && (
                            <span className="sr-only">
                                {step.statusLabel}:{' '}
                            </span>
                        )}
                    {step.label}
                </>
            }
        />
    );
}

function SetupStepList({
    steps,
}: {
    readonly steps: readonly SetupStepModel[];
}) {
    const isPending = useIsPagePending();
    const isDone = (step: SetupStepModel) =>
        !isPending && step.status === SetupRowStatus.Done;
    const firstBlocked = steps.find(
        (step) => step.status === SetupRowStatus.NotApplicable,
    );
    return (
        <StepList>
            {steps
                .filter((step) => !isDone(step))
                .map((step) => (
                    <SetupStepItem
                        isFirstBlocked={step === firstBlocked}
                        key={step.key}
                        step={step}
                    />
                ))}
            <DoneSteps steps={steps.filter((step) => isDone(step))} />
        </StepList>
    );
}

function StepIcon({ status }: { readonly status: SetupRowStatus }) {
    switch (status) {
        case SetupRowStatus.Done: {
            return <CircleCheck aria-hidden className="text-ink-muted" />;
        }
        case SetupRowStatus.Failed: {
            return <CircleX aria-hidden />;
        }
        case SetupRowStatus.Missing: {
            return <CircleAlert aria-hidden />;
        }
        case SetupRowStatus.NotApplicable:
        case SetupRowStatus.NotChecked: {
            return <CircleDashed aria-hidden />;
        }
    }
}
