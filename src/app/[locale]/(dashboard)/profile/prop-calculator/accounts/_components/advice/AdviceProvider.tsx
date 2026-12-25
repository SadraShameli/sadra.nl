'use client';

import { useQuery } from '@tanstack/react-query';
import {
    type ComponentProps,
    createContext,
    type ReactNode,
    use,
    useMemo,
    useState,
} from 'react';

import { parsePositionSizeStop } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/positionSize/positionSizeUrlState';
import { useDebouncedValue } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useDebouncedSimulation';
import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import { ACCOUNT_LIST_INPUT } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    FirmPayoutCountKind,
    firmPayoutCountOutcomeOf,
    ledgerQueryFailureOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/detailState';
import {
    measuredRebuyLagOf,
    RebuyLagLineKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/measuredRebuyLag';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import {
    ErrorNoticeTitle,
    QueryErrorNotice,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Button } from '~/components/ui/button';
import { type Messages } from '~/lib/i18n/messages';
import { useText } from '~/lib/i18n/useText';
import {
    type AccountStage,
    trackedAccountOf,
    usdCentsFromDollars,
} from '~/lib/prop-accounts';
import { AdviceSource } from '~/lib/prop-calculator/advisor';
import { MAX_ACCEPTED_RUNGS } from '~/lib/schemas/propAccounts';
import { useTRPC } from '~/trpc/react';

import {
    AdviceInputKind,
    adviceInputOf,
    type ReadyAdviceInput,
} from './adviceInput';
import {
    AdviceDisplayKind,
    leftOutOptimumRow,
    OptimumRowStatus,
    type OptimumRowView,
} from './adviceViewModel';
import { type DailyCardEntry } from './DailyPlanCardView';
import { type DecisionLog, type DecisionSuggestion } from './DecisionLog';
import { DEFAULT_ENTRY_INSTRUMENT } from './InstrumentStopEntry';
import { type LastFigures } from './lastFigures';
import { type DpAdviceQuery } from './OptimaTable';
import {
    optimaFiguresSchema,
    type ValueFigures,
    valueFiguresSchema,
} from './outlookFigures';
import {
    AccountAdvicePhase,
    type AccountAdviceState,
    AdviceValuesPhase,
    OptimaPhase,
    type OptimaState,
    useAccountAdvice,
} from './useAccountAdvice';
import { type AdviceViews, useAdviceViews } from './useAdviceViews';
import { useLastFigures } from './useLastFigures';
import { useRiskCheck } from './useRiskCheck';

export enum AdviceKind {
    Notice = 'notice',
    Pending = 'pending',
    Ready = 'ready',
}

export type AdviceModel =
    | ReadyAdvice
    | { readonly kind: AdviceKind.Notice; readonly notice: ReactNode }
    | { readonly kind: AdviceKind.Pending };

export interface ReadyAdvice {
    readonly accountId: string;
    readonly alerts: ReactNode;
    readonly decisions: DecisionRows | undefined;
    readonly decisionsError: null | string;
    readonly dpAdvice: DpAdviceQuery;
    readonly entry: DailyCardEntry;
    readonly input: ReadyAdviceInput;
    readonly kind: AdviceKind.Ready;
    readonly lastOptima: LastFigures<readonly OptimumRowView[]> | null;
    readonly lastValues: LastFigures<ValueFigures> | null;
    readonly optimaRows: null | readonly OptimumRowView[];
    readonly riskCheck: ReturnType<typeof useRiskCheck>;
    readonly state: Extract<
        AccountAdviceState,
        { phase: AccountAdvicePhase.Ready }
    >;
    readonly suggestion: DecisionSuggestion | null;
    readonly views: AdviceViews;
}

type AdviceInputSubject =
    keyof Messages['propAccountDetail']['records']['adviceFromOldData'];

type DecisionRows = NonNullable<
    ComponentProps<typeof DecisionLog>['decisions']
>;

interface InputQuery {
    readonly data: unknown;
    readonly error: null | { readonly message: string };
    readonly isError: boolean;
    readonly refetch: () => unknown;
}

interface NamedQuery {
    readonly label: AdviceInputSubject;
    readonly query: InputQuery;
}

const EMPTY_DECISIONS: DecisionRows = [];

const PENDING_ADVICE: AdviceModel = { kind: AdviceKind.Pending };

const POSITION_SIZING_DEBOUNCE_MS = 500;

const AdviceContext = createContext<AdviceModel>(PENDING_ADVICE);

export function AdviceProvider({
    children,
    id,
    userId,
}: {
    readonly children: ReactNode;
    readonly id: string;
    readonly userId: string;
}) {
    return (
        <AdviceContext value={useAdviceModel(id, userId)}>
            {children}
        </AdviceContext>
    );
}

export function useAdvice(): AdviceModel {
    return use(AdviceContext);
}

function AdviceNotice({
    detail,
    title,
}: {
    readonly detail: string;
    readonly title: string;
}) {
    return (
        <StatusRow detail={detail} title={title} tone={StatusTone.Neutral} />
    );
}

function BlockedAdvice({
    queries,
}: {
    readonly queries: readonly NamedQuery[];
}) {
    const { t } = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-2">
            {queries.map(({ label, query }) => (
                <QueryErrorNotice
                    canRetry={false}
                    key={label}
                    query={query}
                    title={t(`records.loadFailed.${label}`)}
                />
            ))}
            <Button
                className="self-start"
                onClick={() => {
                    for (const { query } of queries) void query.refetch();
                }}
                variant="outline"
            >
                {t('advicePanel.retry')}
            </Button>
        </div>
    );
}

function figuresKeyOf(
    userId: string,
    account: undefined | { readonly id: string; readonly stage: AccountStage },
    locale: string,
    slot: 'optima' | 'values',
): null | string {
    return account === undefined
        ? null
        : [userId, account.id, account.stage, locale, slot].join(':');
}

function isShownOnce({ source, status }: OptimumRowView): boolean {
    return (
        source !== AdviceSource.NextPayoutProjection ||
        status === OptimumRowStatus.LeftOut
    );
}

function RefreshFailures({
    queries,
}: {
    readonly queries: readonly NamedQuery[];
}) {
    const { t } = useText('propAccountDetail');
    if (queries.length === 0) return null;
    return (
        <div className="flex flex-col gap-2">
            {queries.map(({ label, query }) => (
                <QueryErrorNotice
                    key={label}
                    message={t(`records.adviceFromOldData.${label}`, {
                        message:
                            query.error?.message ?? t('shared.requestFailed'),
                    })}
                    title={t(`records.refreshFailed.${label}`)}
                />
            ))}
            <Button
                className="self-start"
                onClick={() => {
                    for (const { query } of queries) void query.refetch();
                }}
                variant="outline"
            >
                {t('advicePanel.retryRefresh')}
            </Button>
        </div>
    );
}

function suggestionFrom(
    { view }: AdviceViews,
    input: ReadyAdviceInput,
    optima: OptimaState,
): DecisionSuggestion | null {
    if (view.kind !== AdviceDisplayKind.Ready || view.documented === null) {
        return null;
    }
    const headlineRisk = view.documented.rungs[0]?.risk ?? 0;
    const acceptedRungsCents = view.documented.rungs
        .map((rung) => usdCentsFromDollars(rung.risk))
        .filter((cents) => cents > 0)
        .slice(0, MAX_ACCEPTED_RUNGS);
    return {
        acceptedRiskCents: usdCentsFromDollars(headlineRisk),
        acceptedRungsCents,
        headlineRiskCents: usdCentsFromDollars(headlineRisk),
        snapshotId: input.snapshotId,
        source:
            optima.phase === OptimaPhase.Ready
                ? view.provenance.source
                : AdviceSource.Documented,
        stage: input.stage,
    };
}

function useAdviceModel(id: string, userId: string): AdviceModel {
    const text = useText('propAccountDetail');
    const accountsText = useText('propAccounts');
    const { t } = text;
    const api = useTRPC();
    const accountQuery = useQuery(
        api.propAccounts.account.get.queryOptions({ id }),
    );
    const accountsListQuery = useQuery(
        api.propAccounts.account.list.queryOptions(ACCOUNT_LIST_INPUT),
    );
    const snapshotsQuery = useQuery(
        api.propAccounts.snapshot.listForAccount.queryOptions({ id }),
    );
    const eventsQuery = useQuery(
        api.propAccounts.event.listForAccount.queryOptions({ id }),
    );
    const ledgerEventsQuery = useQuery(
        api.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT),
    );
    const payoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions({ accountId: id }),
    );
    const ledgerPayoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const rulebookQuery = useQuery(
        api.propAccounts.rulebook.get.queryOptions(),
    );
    const dpAdvice = useQuery(
        api.propAccounts.dpAdvice.listForAccount.queryOptions({ id }),
    );
    const decisionsQuery = useQuery(
        api.propAccounts.decision.listForAccount.queryOptions({ id }),
    );

    const account = useMemo(
        () =>
            accountQuery.data === undefined
                ? undefined
                : trackedAccountOf(accountQuery.data),
        [accountQuery.data],
    );
    const rebuyLagLine = useMemo(
        () =>
            measuredRebuyLagOf({
                accounts: accountsListQuery.data,
                events: ledgerEventsQuery.data,
                planSerial: account?.planSerial ?? null,
                userId,
            }),
        [
            account?.planSerial,
            accountsListQuery.data,
            ledgerEventsQuery.data,
            userId,
        ],
    );
    const measuredRebuyLag =
        rebuyLagLine?.kind === RebuyLagLineKind.Measured
            ? rebuyLagLine.value
            : null;
    const today = useTodayIsoDate();

    const [instrument, setInstrument] = useState(DEFAULT_ENTRY_INSTRUMENT);
    const [stopInput, setStopInput] = useState('');
    const stopPoints = parsePositionSizeStop(stopInput);
    const enteredSizing = useMemo(
        () => (stopPoints === null ? null : { instrument, stopPoints }),
        [instrument, stopPoints],
    );
    const positionSizing = useDebouncedValue(
        enteredSizing,
        POSITION_SIZING_DEBOUNCE_MS,
    );
    const isSettled =
        enteredSizing?.instrument === positionSizing?.instrument &&
        enteredSizing?.stopPoints === positionSizing?.stopPoints;
    const entry = useMemo<DailyCardEntry>(
        () => ({
            instrument,
            isSettled,
            onInstrumentChange: setInstrument,
            onStopInputChange: setStopInput,
            stopInput,
            stopPoints,
        }),
        [instrument, isSettled, stopInput, stopPoints],
    );

    const ledgerFailure = ledgerQueryFailureOf(text, [
        {
            data: accountsListQuery.data,
            error: accountsListQuery.error,
            subject: 'accounts list',
        },
        {
            data: ledgerEventsQuery.data,
            error: ledgerEventsQuery.error,
            subject: 'ledger events',
        },
        {
            data: ledgerPayoutsQuery.data,
            error: ledgerPayoutsQuery.error,
            subject: 'firm payouts',
        },
    ]);
    const firmPayoutCount = useMemo(
        () =>
            firmPayoutCountOutcomeOf(text, {
                accounts: accountsListQuery.data,
                events: ledgerEventsQuery.data,
                failure: ledgerFailure,
                firmId: account?.firmId ?? null,
                payouts: ledgerPayoutsQuery.data,
                today,
                userId,
            }),
        [
            account?.firmId,
            accountsListQuery.data,
            ledgerEventsQuery.data,
            ledgerFailure,
            ledgerPayoutsQuery.data,
            text,
            today,
            userId,
        ],
    );
    const built = useMemo(
        () =>
            adviceInputOf(text, accountsText, {
                account,
                events: eventsQuery.data,
                firmPayoutCount,
                ledgerAccounts: accountsListQuery.data,
                ledgerEvents: ledgerEventsQuery.data,
                measuredRebuyLag,
                payouts: payoutsQuery.data,
                positionSizing,
                rulebook: rulebookQuery.data,
                snapshots: snapshotsQuery.data,
                today,
            }),
        [
            account,
            accountsListQuery.data,
            accountsText,
            eventsQuery.data,
            firmPayoutCount,
            ledgerEventsQuery.data,
            measuredRebuyLag,
            payoutsQuery.data,
            positionSizing,
            rulebookQuery.data,
            snapshotsQuery.data,
            text,
            today,
        ],
    );
    const input = built.kind === AdviceInputKind.Ready ? built : null;
    const state = useAccountAdvice(input?.input ?? null);
    const views = useAdviceViews({ adviceState: state, input });
    const decisions = decisionsQuery.data;
    const riskCheck = useRiskCheck({
        advisor: input?.input.advisor ?? null,
        decisions: decisions ?? EMPTY_DECISIONS,
        today,
    });

    const { locale } = text.format;
    const optimaRows = useMemo(
        () =>
            views?.view.kind !== AdviceDisplayKind.Ready ||
            state.phase !== AccountAdvicePhase.Ready ||
            state.optima.phase !== OptimaPhase.Ready
                ? null
                : [
                      ...views.view.optima.filter(isShownOnce),
                      ...state.failedOptima.map((failure) =>
                          leftOutOptimumRow(
                              text,
                              failure.source,
                              failure.reason,
                          ),
                      ),
                  ],
        [state, text, views],
    );
    const values = useMemo(
        () =>
            views === null ||
            state.phase !== AccountAdvicePhase.Ready ||
            state.values.phase !== AdviceValuesPhase.Ready
                ? null
                : views.valueView,
        [state, views],
    );
    const lastOptima = useLastFigures({
        current: optimaRows,
        key: figuresKeyOf(userId, accountQuery.data, locale, 'optima'),
        schema: optimaFiguresSchema,
    });
    const lastValues = useLastFigures({
        current: values,
        key: figuresKeyOf(userId, accountQuery.data, locale, 'values'),
        schema: valueFiguresSchema,
    });

    const inputQueries: readonly NamedQuery[] = [
        { label: 'account', query: accountQuery },
        { label: 'accounts list', query: accountsListQuery },
        { label: 'account events', query: eventsQuery },
        { label: 'ledger events', query: ledgerEventsQuery },
        { label: 'payouts', query: payoutsQuery },
        { label: 'rulebook', query: rulebookQuery },
        { label: 'snapshots', query: snapshotsQuery },
    ];
    const blocking = inputQueries.filter(
        ({ query }) => query.isError && query.data === undefined,
    );
    if (blocking.length > 0) {
        return {
            kind: AdviceKind.Notice,
            notice: <BlockedAdvice queries={blocking} />,
        };
    }
    if (accountQuery.isPending || rulebookQuery.isPending) {
        return PENDING_ADVICE;
    }
    const outdated = [
        ...inputQueries,
        { label: 'firm payouts', query: ledgerPayoutsQuery } as const,
    ].filter(({ query }) => query.isError && query.data !== undefined);
    switch (built.kind) {
        case AdviceInputKind.Inactive: {
            return {
                kind: AdviceKind.Notice,
                notice: (
                    <AdviceNotice
                        detail={t('advicePanel.inactive.detail')}
                        title={t('advicePanel.inactive.title')}
                    />
                ),
            };
        }
        case AdviceInputKind.Loading: {
            return PENDING_ADVICE;
        }
        case AdviceInputKind.NoSnapshot: {
            return {
                kind: AdviceKind.Notice,
                notice: (
                    <AdviceNotice
                        detail={t('advicePanel.noSnapshot.description')}
                        title={t('advicePanel.noSnapshot.title')}
                    />
                ),
            };
        }
        case AdviceInputKind.NotModeled: {
            return {
                kind: AdviceKind.Notice,
                notice: (
                    <AdviceNotice
                        detail={text.writeError(built.reason)}
                        title={t('advicePanel.notModeled.title')}
                    />
                ),
            };
        }
        case AdviceInputKind.Ready: {
            if (views === null || state.phase !== AccountAdvicePhase.Ready) {
                return PENDING_ADVICE;
            }
            return {
                accountId: id,
                alerts: (
                    <>
                        <RefreshFailures queries={outdated} />
                        {rebuyLagLine?.kind === RebuyLagLineKind.Failed && (
                            <QueryErrorNotice
                                consequence={t(
                                    'advicePanel.rebuyLagConsequence',
                                )}
                                message={rebuyLagLine.message}
                                title={ErrorNoticeTitle.RebuyLag}
                            />
                        )}
                        {firmPayoutCount.kind ===
                            FirmPayoutCountKind.Failed && (
                            <QueryErrorNotice
                                canRetry
                                consequence={t(
                                    'advicePanel.firmCountConsequence',
                                )}
                                message={firmPayoutCount.message}
                                title={ErrorNoticeTitle.FirmPayoutCount}
                            />
                        )}
                    </>
                ),
                decisions,
                decisionsError: decisionsQuery.isError
                    ? decisionsQuery.error.message
                    : null,
                dpAdvice,
                entry,
                input: built,
                kind: AdviceKind.Ready,
                lastOptima,
                lastValues,
                optimaRows,
                riskCheck,
                state,
                suggestion:
                    outdated.length === 0
                        ? suggestionFrom(views, built, state.optima)
                        : null,
                views,
            };
        }
    }
}
