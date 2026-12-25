'use client';

import { MoreHorizontal, Pencil } from 'lucide-react';

import { PendingBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingBadge';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { DetailList, DetailListLayout } from '~/components/DetailList';
import { PageHeader } from '~/components/PageHeader';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip } from '~/components/StatStrip';
import { Button } from '~/components/ui/button';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

const PENDING_CHAIN_STEPS = [1, 2, 3, 4, 5] as const;

const PENDING_RULES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

const EVAL_VALUE_ROWS = [
    'value-credit-free',
    'milestone-value',
    'milestone-gain',
] as const;

const PENDING_VALUE_ROWS = [
    'value-credit-free',
    'value-credit-inclusive',
    'milestone-value',
    'milestone-gain',
    'milestone-debited',
    'milestone-received',
    'next-payout-time',
    'next-payout-account-lost',
    'next-payout-breach',
    'next-payout-reset-fee',
    'next-payout-paying-trials',
] as const;

export function PendingAccountHeader() {
    const { t } = useText('propAccountDetail');
    const commonText = useText('common');
    return (
        <PageHeader
            actions={
                <>
                    <Button disabled type="button" variant="outline">
                        <Pencil />
                        {commonText.t('actions.edit')}
                    </Button>
                    <Button
                        aria-hidden
                        disabled
                        size="icon"
                        type="button"
                        variant="outline"
                    >
                        <MoreHorizontal />
                    </Button>
                </>
            }
            backLink={{
                href: routes.propCalculator.accounts.index,
                label: t('state.allAccounts'),
            }}
            className="mb-0"
            lead={<SkeletonText className="w-56" />}
            meta={
                <>
                    <PendingBadge className="w-12" />
                    <PendingBadge className="w-10" />
                </>
            }
            title={<SkeletonText className="w-64" />}
        />
    );
}

export function PendingChain() {
    return (
        <DetailList
            items={PENDING_CHAIN_STEPS.map((step) => ({
                id: String(step),
                label: '',
                value: <SkeletonText className="w-24" />,
            }))}
            layout={DetailListLayout.Wide}
        />
    );
}

export function PendingFromState({
    hasNextPayout,
    isEval,
}: {
    readonly hasNextPayout: boolean;
    readonly isEval: boolean;
}) {
    const { t } = useText('propOverview');
    const labels = {
        'milestone-debited': t('fromState.milestone.debited'),
        'milestone-gain': t(
            `fromState.milestone.gain.${isEval ? 'eval' : 'funded'}`,
        ),
        'milestone-received': t('fromState.milestone.received'),
        'milestone-value': t(
            `fromState.milestone.label.${isEval ? 'eval' : 'funded'}`,
        ),
        'next-payout-account-lost': t('fromState.accountLost'),
        'next-payout-breach': t('fromState.breach'),
        'next-payout-paying-trials': t('fromState.payingTrials'),
        'next-payout-reset-fee': t('fromState.resetFees'),
        'next-payout-time': t('fromState.expectedTime'),
        'value-credit-free': t('fromState.valueCreditFree'),
        'value-credit-inclusive': t('fromState.valueInclusive'),
    };
    return (
        <div className="flex flex-col gap-3">
            <DetailList
                items={(isEval ? EVAL_VALUE_ROWS : PENDING_VALUE_ROWS)
                    .filter(
                        (id) => hasNextPayout || !id.startsWith('next-payout'),
                    )
                    .map((id) => ({
                        id,
                        label: labels[id],
                        value: <SkeletonText className="w-32" />,
                    }))}
                layout={DetailListLayout.Wide}
            />
            <p className="text-xs text-muted-foreground">
                <PendingSentence
                    className="w-16"
                    write={(date) => t('fromState.startBasis', { date })}
                />
                ; <SkeletonText className="w-16" />.{' '}
                {t('fromState.creditBasis')}
            </p>
        </div>
    );
}

export function PendingPlanRules() {
    const { t } = useText('propAccountDetail');
    return (
        <div className="grid gap-x-8 gap-y-6 lg:grid-cols-2">
            {[
                t('state.planRules.current', {
                    title: t('state.planRules.funded'),
                }),
                t('state.planRules.eval'),
            ].map((title) => (
                <section className="flex flex-col gap-3" key={title}>
                    <PanelSubheading>{title}</PanelSubheading>
                    <DetailList
                        items={PENDING_RULES.map((rule) => ({
                            id: String(rule),
                            label: '',
                            value: <SkeletonText className="w-24" />,
                        }))}
                    />
                </section>
            ))}
        </div>
    );
}

export function PendingRetire() {
    const { t } = useText('propAccountDetail');
    return (
        <>
            <p className="text-sm">
                <SkeletonText className="w-64" />
            </p>
            <StatStrip
                isLoading
                items={[
                    {
                        caption: '',
                        id: 'keep',
                        label: t('fromState.retire.keeping'),
                        value: null,
                    },
                    {
                        caption: '',
                        id: 'switch',
                        label: t('fromState.retire.freshAfterCost'),
                        value: null,
                    },
                    {
                        id: 'switch-cost',
                        label: t('fromState.retire.cost'),
                        value: null,
                    },
                    {
                        id: 'remaining-days',
                        label: t('fromState.retire.daysLeft'),
                        value: null,
                    },
                ]}
                label={t('fromState.retire.title')}
            />
        </>
    );
}
