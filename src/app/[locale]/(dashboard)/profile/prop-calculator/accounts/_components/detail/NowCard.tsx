import { CircleAlert } from 'lucide-react';

import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import {
    type AccountValueColumns,
    AtRiskKind,
    EvPerAttemptKind,
    ExpectedPayoutsKind,
    type NextActionView,
    NextPayoutKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountValueColumns';
import { type LastFigures } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/lastFigures';
import { type OverviewAlert } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { PendingText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingText';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { StatStrip, type StatStripItem } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import { AlertKind } from '~/lib/prop-accounts';
import {
    AccountAction,
    type SnapshotPlausibilityIssue,
} from '~/lib/prop-calculator/advisor';

import { type AccountFigures } from './accountFigures';
import { type AccountRoom } from './accountRoom';

type StripFigures = Pick<AccountFigures, 'atRisk' | 'expected' | 'nextPayout'>;

export function AccountStrip({
    columns,
    isEnded = false,
    isSimulated = true,
    last,
    room,
    roomGap = null,
    roomNotes = [],
}: {
    readonly columns: AccountValueColumns | undefined;
    readonly isEnded?: boolean;
    readonly isSimulated?: boolean;
    readonly last: LastFigures<StripFigures> | null;
    readonly room: AccountRoom | null;
    readonly roomGap?: null | string;
    readonly roomNotes?: readonly string[];
}) {
    const text = useText('propAccountDetail');
    const { format, t } = text;
    const items: readonly StatStripItem[] = [
        ...(room === null
            ? roomGap === null
                ? []
                : [
                      {
                          caption: roomGap,
                          id: 'cushion',
                          label: t('state.cushion'),
                          value: '-',
                      },
                  ]
            : [
                  {
                      caption:
                          room.deducted > 0
                              ? t('state.afterPayout', {
                                    amount: format.currency(room.deducted),
                                })
                              : t('state.asOf', {
                                    date: format.date(room.asOf),
                                }),
                      id: 'cushion',
                      info:
                          roomNotes.length === 0
                              ? undefined
                              : roomNotes.map((note) => (
                                    <p key={note}>{note}</p>
                                )),
                      label: t('state.cushion'),
                      value: format.currency(room.cushion),
                  },
                  {
                      caption: t('state.asOf', {
                          date: format.date(room.asOf),
                      }),
                      id: 'balance',
                      label: t('state.history.balance'),
                      value: format.currency(room.balance),
                  },
                  {
                      caption: isEnded
                          ? t('state.asOf', { date: format.date(room.asOf) })
                          : t(
                                room.isLimitFixed
                                    ? 'state.locked'
                                    : 'state.notLocked',
                            ),
                      id: 'limit',
                      label: t('state.floor'),
                      value: format.currency(room.limit),
                  },
              ]),
        ...(isSimulated ? simulatedItemsOf(text, columns, last) : []),
    ];
    return items.length === 0 ? null : (
        <StatStrip items={items} label={t('state.valueStrip')} />
    );
}

export function NowCard({
    action,
    issues,
    onEnterBalance,
    room,
    urgent,
}: {
    readonly action: NextActionView;
    readonly issues: readonly SnapshotPlausibilityIssue[];
    readonly onEnterBalance: () => void;
    readonly room: AccountRoom | null;
    readonly urgent: null | OverviewAlert;
}) {
    const text = useText('propAccountDetail');
    const { t, writeError } = text;
    const reason = action.reason === null ? null : sentenceOf(action.reason);
    const enterBalance =
        action.action === AccountAction.EnterSnapshot ? (
            <Button onClick={onEnterBalance} type="button">
                {t('state.enterBalance')}
            </Button>
        ) : null;
    return (
        <div className="flex flex-col gap-3">
            {urgent === null ? (
                <StatusRow
                    actions={enterBalance ?? undefined}
                    detail={reason ?? undefined}
                    title={action.text}
                    tone={StatusTone.Neutral}
                />
            ) : (
                <Alert variant="destructive">
                    <CircleAlert aria-hidden className="size-4" />
                    <AlertTitle as="h2" className="text-base">
                        {urgentTitleOf(text, urgent, room)}
                    </AlertTitle>
                    <AlertDescription>
                        <p>{sentenceOf(urgent.message)}</p>
                        <p>
                            {[sentenceOf(action.text), reason]
                                .filter((part) => part !== null)
                                .join(' ')}
                        </p>
                    </AlertDescription>
                    {enterBalance}
                </Alert>
            )}
            {issues.map((issue) => (
                <WarningNote
                    className="text-sm"
                    key={`${issue.field}-${issue.kind}`}
                >
                    {writeError(issue.message)}
                </WarningNote>
            ))}
        </div>
    );
}

export function PendingNow() {
    const { t } = useText('propAccountDetail');
    return (
        <>
            <StatusRow
                detail={<PendingText characters={90} />}
                title={<PendingText characters={30} />}
                tone={StatusTone.Neutral}
            />
            <StatStrip
                isLoading
                items={[
                    {
                        caption: '',
                        id: 'cushion',
                        label: t('state.cushion'),
                        value: null,
                    },
                    {
                        caption: '',
                        id: 'balance',
                        label: t('state.history.balance'),
                        value: null,
                    },
                    {
                        caption: '',
                        id: 'limit',
                        label: t('state.floor'),
                        value: null,
                    },
                    {
                        caption: '',
                        id: 'next-payout',
                        label: t('accounts.column.nextPayout'),
                        value: null,
                    },
                    {
                        caption: '',
                        id: 'expected-payouts',
                        label: t('accounts.column.expectedPayouts'),
                        pendingCaption: t('figuresRun.wait'),
                        value: null,
                    },
                ]}
                label={t('state.valueStrip')}
            />
        </>
    );
}

function marginTextOf(margin: null | string): string {
    return margin === null ? '' : `± ${margin}`;
}

function perAttemptTextOf(columns: AccountValueColumns | undefined): string {
    const perAttempt = columns?.evPerAttempt;
    switch (perAttempt?.kind) {
        case EvPerAttemptKind.Pending:
        case undefined: {
            return '';
        }
        case EvPerAttemptKind.Ready: {
            return perAttempt.text;
        }
        case EvPerAttemptKind.Unavailable: {
            return perAttempt.reason;
        }
    }
}

function simulatedItemsOf(
    { format, t }: AccountDetailText,
    columns: AccountValueColumns | undefined,
    lastFigures: LastFigures<StripFigures> | null,
): readonly StatStripItem[] {
    if (columns?.expectedPayouts.kind === ExpectedPayoutsKind.NotValued) {
        return [];
    }
    const last = lastFigures?.figures;
    const isPending =
        columns === undefined ||
        columns.expectedPayouts.kind === ExpectedPayoutsKind.Pending;
    const nextPayout = isPending ? last?.nextPayout : columns.nextPayout;
    const expected =
        columns?.expectedPayouts.kind === ExpectedPayoutsKind.Ready
            ? columns.expectedPayouts
            : last?.expected;
    const isAtRiskPending =
        columns === undefined || columns.atRisk?.kind === AtRiskKind.AtLeast;
    const atRisk = isAtRiskPending ? last?.atRisk : columns.atRisk;
    const lastText =
        lastFigures === null
            ? null
            : t('figuresRun.from', {
                  date: format.dateTime(new Date(lastFigures.savedAt)),
              });
    const keptText = isPending ? lastText : null;
    const isAskingBalance =
        columns?.action.action === AccountAction.EnterSnapshot &&
        nextPayout?.headline == null;
    const isEval =
        nextPayout?.kind === NextPayoutKind.NotFunded ||
        (columns !== undefined && columns.atRisk !== null);
    return [
        ...(isEval
            ? atRisk?.kind === AtRiskKind.Unavailable
                ? []
                : [
                      {
                          caption: isAtRiskPending
                              ? (lastText ?? '')
                              : perAttemptTextOf(columns),
                          id: 'at-risk',
                          info: atRisk?.note ?? undefined,
                          isLoading: atRisk?.amount == null,
                          label: t('values.atRisk.label'),
                          value: atRisk?.amount,
                      },
                  ]
            : [
                  {
                      caption: isAskingBalance
                          ? undefined
                          : [nextPayout?.detail, keptText]
                                .filter((part) => part != null)
                                .join(' '),
                      id: 'next-payout',
                      isLoading: nextPayout === undefined && !isAskingBalance,
                      label: t('accounts.column.nextPayout'),
                      value: nextPayout?.headline ?? '-',
                  },
              ]),
        {
            caption: keptText ?? marginTextOf(expected?.margin ?? null),
            id: 'expected-payouts',
            info: (
                <>
                    <p>{t('adviceValue.valueBasis')}</p>
                    <p>{t('fromState.personalRules.note')}</p>
                    <p>{t('adviceValue.margin')}</p>
                </>
            ),
            isLoading: expected === undefined,
            label: t('accounts.column.expectedPayouts'),
            pendingCaption: t('figuresRun.wait'),
            value: expected?.amount,
        },
    ];
}

function urgentTitleOf(
    { format, t }: AccountDetailText,
    urgent: OverviewAlert,
    room: AccountRoom | null,
): string {
    return room !== null && urgent.kind === AlertKind.NearFloor
        ? t('state.nearLimit', { amount: format.currency(room.cushion) })
        : urgent.kindLabel;
}
