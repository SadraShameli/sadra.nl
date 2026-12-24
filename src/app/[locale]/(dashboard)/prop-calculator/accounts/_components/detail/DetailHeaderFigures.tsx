'use client';

import {
    ExpectedPayoutsValue,
    NextActionValue,
    NextPayoutValue,
    ValueDetailLines,
} from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/AccountValueCells';
import { ExpectedPayoutsKind } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/accountValueColumns';
import {
    ErrorNoticeTitle,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/QueryErrorNotice';
import { sentenceOf } from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/sentenceText';
import {
    type AccountValues,
    hasPendingValues,
} from '~/app/[locale]/(dashboard)/prop-calculator/accounts/_components/useAccountValues';
import { StatStrip } from '~/components/StatStrip';
import { Skeleton } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';

export function DetailHeaderFigures({
    accountId,
    values,
}: {
    readonly accountId: string;
    readonly values: AccountValues;
}) {
    const { t } = useText('propAccountDetail');
    const columns = values.columns.get(accountId);
    if (values.notice !== null) {
        return (
            <QueryErrorNotice
                message={values.notice}
                title={ErrorNoticeTitle.Values}
            />
        );
    }
    if (columns === undefined) {
        return (
            <div
                aria-busy="true"
                aria-label={t('state.computingHeader')}
                role="status"
            >
                <Skeleton className="h-16 w-full" />
            </div>
        );
    }
    const { action, expectedPayouts, nextPayout } = columns;
    const hasExpectedPayoutsCaption =
        columns.atRisk !== null || columns.evPerAttempt !== null;
    return (
        <div
            aria-busy={hasPendingValues(values)}
            className="flex flex-col gap-2"
        >
            <StatStrip
                items={[
                    {
                        caption:
                            action.reason === null
                                ? undefined
                                : sentenceOf(action.reason),
                        id: 'next-action',
                        label: t('accounts.column.nextAction'),
                        value: <NextActionValue action={action} />,
                    },
                    {
                        caption: hasExpectedPayoutsCaption ? (
                            <ValueDetailLines columns={columns} />
                        ) : undefined,
                        id: 'expected-payouts',
                        label: t('accounts.column.expectedPayouts'),
                        value: (
                            <ExpectedPayoutsValue
                                expectedPayouts={expectedPayouts}
                            />
                        ),
                    },
                    {
                        caption: nextPayout.note ?? undefined,
                        id: 'next-payout',
                        label: t('accounts.column.nextPayout'),
                        value: <NextPayoutValue nextPayout={nextPayout} />,
                    },
                ]}
                label={t('state.valueStrip')}
            />
            {expectedPayouts.kind !== ExpectedPayoutsKind.NotValued && (
                <p className="text-xs text-muted-foreground">
                    {t('fromState.personalRules.note')}
                </p>
            )}
        </div>
    );
}
