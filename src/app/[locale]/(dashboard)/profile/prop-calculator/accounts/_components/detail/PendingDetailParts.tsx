'use client';

import { Archive, Pencil, Trash2 } from 'lucide-react';

import { PendingBadge } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingBadge';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { DetailList } from '~/components/DetailList';
import { PageHeader } from '~/components/PageHeader';
import { PanelSubheading } from '~/components/PanelSubheading';
import { PendingPage } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { Button } from '~/components/ui/button';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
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
                    <span className="mt-3 flex flex-wrap gap-2">
                        <PendingBadge className="w-12" />
                        <PendingBadge className="w-10" />
                    </span>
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
            </div>
            <div className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('state.section.performance')}
                </PanelSubheading>
                <p className="text-sm">
                    <SkeletonText className="w-96" />
                </p>
            </div>
            <div className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('state.section.valueAndPayout')}
                </PanelSubheading>
                <PendingFromState />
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

export function PendingFromState() {
    const { t } = useText('propOverview');
    const labels = {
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
            <DetailList
                items={PENDING_FROM_STATE_ROWS.map((id) => ({
                    id,
                    label: labels[id],
                    value: <SkeletonText className="w-32" />,
                }))}
            />
        </PendingPage>
    );
}

export function PendingHeaderFigures() {
    const { t } = useText('propAccountDetail');
    return (
        <StatStrip
            isLoading
            items={[
                {
                    caption: '',
                    id: 'next-action',
                    label: t('accounts.column.nextAction'),
                    value: null,
                },
                {
                    id: 'expected-payouts',
                    label: t('accounts.column.expectedPayouts'),
                    value: null,
                },
                {
                    id: 'next-payout',
                    label: t('accounts.column.nextPayout'),
                    value: null,
                },
            ]}
            label={t('state.valueStrip')}
        />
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
            <div className="flex h-9 items-center text-sm">
                <SkeletonText className="w-32" />
            </div>
        </div>
    );
}

const PENDING_FROM_STATE_ROWS = [
    'value-credit-free',
    'value-credit-inclusive',
    'next-payout-time',
    'next-payout-account-lost',
    'next-payout-breach',
    'next-payout-reset-fee',
    'next-payout-paying-trials',
] as const;

const PENDING_PLAN_STATS = [
    'ptdd',
    'drawdown',
    'payout',
    'min-days',
    'consistency',
] as const;
