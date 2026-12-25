'use client';

import {
    ExpectedPayoutsValue,
    NextActionValue,
    NextPayoutValue,
    ValueDetailLines,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountValueCells';
import {
    ExpectedPayoutsKind,
    NextPayoutKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountValueColumns';
import { PendingText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingText';
import {
    ErrorNoticeTitle,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import {
    type AccountValues,
    hasPendingValues,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/useAccountValues';
import { PendingPage } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { useText } from '~/lib/i18n/useText';

import {
    PENDING_PAYOUT_NOTE_CHARACTERS,
    PendingHeaderFigures,
} from './PendingDetailParts';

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
            <PendingPage>
                <PendingHeaderFigures />
            </PendingPage>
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
                isStackedOnPhone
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
                        caption:
                            nextPayout.kind === NextPayoutKind.Pending ? (
                                <PendingText
                                    characters={PENDING_PAYOUT_NOTE_CHARACTERS}
                                />
                            ) : (
                                (nextPayout.note ?? undefined)
                            ),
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
