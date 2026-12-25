'use client';

import { Archive, Pencil, Trash2 } from 'lucide-react';
import { type ReactNode } from 'react';

import { PendingBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingBadge';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { PendingText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingText';
import { DetailList } from '~/components/DetailList';
import { InfoNote } from '~/components/InfoNote';
import { PageHeader } from '~/components/PageHeader';
import { PanelSubheading } from '~/components/PanelSubheading';
import { PendingPage } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { Button } from '~/components/ui/button';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { TradingPhase } from '~/lib/prop-calculator';
import { routes } from '~/lib/site/routes';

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
                        variant="ghost"
                    >
                        <Archive />
                    </Button>
                    <Button
                        aria-label={commonText.t('actions.delete')}
                        disabled
                        size="icon"
                        type="button"
                        variant="ghost"
                    >
                        <Trash2 />
                    </Button>
                </>
            }
            backLink={{
                href: routes.propCalculator.accounts.index,
                label: t('state.allAccounts'),
            }}
            className="mb-0"
            lead={
                <>
                    <SkeletonText className="w-72" />{' '}
                    <SkeletonText className="w-20 md:hidden" />
                </>
            }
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

export function PendingAccountState() {
    const { t } = useText('propAccountDetail');
    return (
        <div aria-busy="true" className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
                <p className="text-sm text-muted-foreground">
                    <PendingSentence
                        className="w-20"
                        write={(date) => t('state.asOf', { date })}
                    />
                </p>
                <StatStrip
                    isLoading
                    items={[
                        { id: 'floor', label: t('state.floor'), value: null },
                        { id: 'lock', label: t('state.lock'), value: null },
                        {
                            id: 'cushion',
                            label: t('state.cushion'),
                            value: null,
                        },
                    ]}
                />
                <ul className="flex flex-col gap-1 text-sm">
                    {PENDING_ASSUMPTION_LENGTHS.map((characters) => (
                        <li key={characters}>
                            <PendingText characters={characters} />
                        </li>
                    ))}
                </ul>
            </div>
            <div className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('state.section.performance')}
                </PanelSubheading>
                <div className="flex flex-col gap-4">
                    <p className="text-sm">
                        <SkeletonText className="w-96" />{' '}
                        <SkeletonText className="w-28 md:hidden" />
                    </p>
                    <p className="text-sm">
                        <SkeletonText className="w-64" />
                    </p>
                </div>
            </div>
            <div className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('state.section.valueAndPayout')}
                </PanelSubheading>
                <PendingNextPayout />
                <div>
                    <Button disabled type="button" variant="outline">
                        {t('state.planPayout.button')}
                    </Button>
                </div>
            </div>
            <div className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('state.section.livePreview')}
                </PanelSubheading>
                <p className="text-sm">
                    <SkeletonText className="w-96" />
                </p>
            </div>
            <div className="flex flex-col gap-2">
                <PanelSubheading>{t('state.section.simulate')}</PanelSubheading>
                <div>
                    <Button disabled type="button" variant="outline">
                        {t('state.simulate.button')}
                    </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                    {t('state.simulate.freshStart')}
                </p>
            </div>
        </div>
    );
}

export function PendingChainPosition({
    children,
}: {
    readonly children?: ReactNode;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-2">
            <PanelSubheading as="h4">
                {t('fromState.chain.title')}
            </PanelSubheading>
            <p className="m-0 text-sm text-ink">
                {children ?? (
                    <>
                        <SkeletonText className="w-full" />{' '}
                        <SkeletonText className="w-full md:hidden" />{' '}
                        <SkeletonText className="w-28 md:hidden" />
                    </>
                )}
            </p>
        </div>
    );
}

export function PendingFromState({
    phase = TradingPhase.Funded,
}: {
    readonly phase?: TradingPhase;
}) {
    const { t } = useText('propOverview');
    const labels = {
        'milestone-debited': t('fromState.milestone.debited'),
        'milestone-gain': t('fromState.milestone.gain'),
        'milestone-received': t('fromState.milestone.received'),
        'milestone-value': t(`fromState.milestone.label.${phase}`),
        'next-payout-account-lost': t('fromState.accountLost'),
        'next-payout-breach': t('fromState.breach'),
        'next-payout-paying-trials': t('fromState.payingTrials'),
        'next-payout-reset-fee': t('fromState.resetFees'),
        'next-payout-time': t('fromState.expectedTime'),
        'value-credit-free': t('fromState.valueCreditFree'),
        'value-credit-inclusive': t('fromState.valueInclusive'),
    };
    return (
        <PendingPage>
            <div className="flex flex-col gap-3">
                <DetailList
                    items={PENDING_FROM_STATE_ROWS[phase].map((id) => ({
                        id,
                        label: labels[id],
                        value: <SkeletonText className="w-32" />,
                    }))}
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
        </PendingPage>
    );
}

export function PendingHeaderFigures() {
    const { t } = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-2">
            <StatStrip
                isLoading
                isStackedOnPhone
                items={[
                    {
                        caption: '',
                        id: 'next-action',
                        label: t('accounts.column.nextAction'),
                        pendingCaption: (
                            <PendingText
                                characters={PENDING_REASON_CHARACTERS}
                            />
                        ),
                        pendingValue: <PendingText characters={28} />,
                        value: null,
                    },
                    {
                        id: 'expected-payouts',
                        label: t('accounts.column.expectedPayouts'),
                        value: null,
                    },
                    {
                        caption: '',
                        id: 'next-payout',
                        label: t('accounts.column.nextPayout'),
                        pendingCaption: (
                            <PendingText
                                characters={PENDING_PAYOUT_NOTE_CHARACTERS}
                            />
                        ),
                        value: null,
                    },
                ]}
                label={t('state.valueStrip')}
            />
            <p className="text-xs text-muted-foreground">
                {t('fromState.personalRules.note')}
            </p>
        </div>
    );
}

export function PendingNextPayout({
    phase,
}: {
    readonly phase?: TradingPhase;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-4">
            <PendingFromState phase={phase} />
            <InfoNote
                info={t('fromState.personalRules.note')}
                infoTitle={t('fromState.personalRules.title')}
            >
                {t('fromState.personalRules.simulated')}
            </InfoNote>
            <div className="flex flex-col gap-1">
                <PanelSubheading as="h4">
                    {t('fromState.pathTitle')}
                </PanelSubheading>
                <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
                    <li>
                        <SkeletonText className="w-80" />
                    </li>
                </ul>
            </div>
            <PendingChainPosition />
            <PendingRetire />
        </div>
    );
}

export function PendingPlanRules() {
    const { t } = useText('propTools');
    const stats = {
        consistency: t('planStats.consistency'),
        drawdown: t('planStats.drawdown'),
        'min-days': t('planStats.minDays'),
        payout: t('planStats.payout'),
        ptdd: t('planStats.ptdd'),
    };
    return (
        <div className="flex flex-col gap-4">
            <div className="@container">
                <DetailList
                    className="@2xl:hidden"
                    items={PENDING_PLAN_STATS.map((id) => ({
                        id,
                        label: stats[id],
                        value: <SkeletonText className="w-24" />,
                    }))}
                />
                <div className="flex flex-wrap items-center gap-2 @max-2xl:hidden">
                    {PENDING_PLAN_STATS.map((id) => (
                        <PendingBadge
                            className="w-16"
                            key={id}
                            label={stats[id]}
                        />
                    ))}
                </div>
            </div>
            <div className="flex h-8 items-center text-sm">
                <SkeletonText className="w-32" />
            </div>
        </div>
    );
}

export function PendingRetire({ children }: { readonly children?: ReactNode }) {
    const { t } = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-2">
            <PanelSubheading as="h4">
                {t('fromState.retire.title')}
            </PanelSubheading>
            <p className="m-0 text-sm text-ink">
                {children ?? <SkeletonText className="w-40" />}
            </p>
            <StatStrip
                isLoading
                items={[
                    {
                        id: 'keep',
                        label: t('fromState.retire.keeping'),
                        pendingValue: (
                            <>
                                <span className="block">
                                    <SkeletonText className="w-28" />
                                </span>
                                <span className="block">
                                    <SkeletonText className="w-16" />
                                </span>
                            </>
                        ),
                        value: null,
                    },
                    {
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
        </div>
    );
}

const PENDING_ASSUMPTION_LENGTHS = [86, 60, 78] as const;

const PENDING_REASON_CHARACTERS = 230;

export const PENDING_PAYOUT_NOTE_CHARACTERS = 200;

const PENDING_FROM_STATE_ROWS = {
    [TradingPhase.Eval]: [
        'value-credit-free',
        'value-credit-inclusive',
        'milestone-value',
        'milestone-gain',
    ],
    [TradingPhase.Funded]: [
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
    ],
} as const;

const PENDING_PLAN_STATS = [
    'ptdd',
    'drawdown',
    'payout',
    'min-days',
    'consistency',
] as const;
