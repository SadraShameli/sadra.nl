'use client';

import {
    keepPreviousData,
    skipToken,
    useMutation,
    useQuery,
} from '@tanstack/react-query';
import {
    Check,
    ChevronLeft,
    ChevronRight,
    Circle,
    CircleAlert,
    CircleCheck,
    CircleDashed,
    Pencil,
    Plus,
    Save,
} from 'lucide-react';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { useTodayIsoDate } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useTodayIsoDate';
import type { AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { BalanceDialog } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/BalanceDialog';
import {
    previousValueNoteOf,
    withoutAskedAgain,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/balanceForm';
import { ViolationForm } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/ViolationsSection';
import {
    EVENT_LIST_INPUT,
    LEDGER_LIST_INPUT,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/portfolioListInputs';
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import {
    emptySnapshotFormValues,
    parseSnapshotForm,
    type SnapshotFieldIssue,
    SnapshotFormResultKind,
    type SnapshotFormValues,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/snapshotFieldRules';
import {
    SnapshotFields,
    SnapshotHintDisplay,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/SnapshotFields';
import {
    PropChange,
    useRefreshAfter,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/useRefreshAfter';
import { SaveBar } from '~/components/dashboard';
import { DetailList } from '~/components/DetailList';
import { InfoNote } from '~/components/InfoNote';
import { useBlockNavigationWhile } from '~/components/NavigationBlocker';
import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { TextWithInfo } from '~/components/TextWithInfo';
import { Thing, THING_ICON } from '~/components/thingIcons';
import { CheckboxCard } from '~/components/ToggleCard';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { Dialog } from '~/components/ui/dialog';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { useOnLeave } from '~/components/useOnLeave';
import { WarningNote } from '~/components/WarningNote';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import {
    AccountStage,
    AccountTracking,
    compareText,
    ruleViolationKindLabel,
    signedUsdCentsText,
    SnapshotField,
    type SnapshotFieldRule,
    snapshotFieldRules,
    SnapshotInputKind,
    usdCents,
    usdCentsText,
    usdCentsToText,
} from '~/lib/prop-accounts';
import type { AccountsText } from '~/lib/prop-accounts/core';
import { accountsMessage, accountsPartText } from '~/lib/prop-accounts/core';
import type { DecisionAdherence } from '~/lib/prop-accounts/metrics';
import { snapshotFieldLabel } from '~/lib/prop-accounts/snapshots';
import { findFirm, FirmId, type Plan } from '~/lib/prop-calculator';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';
import { useTRPC } from '~/trpc/react';

import {
    buildWeeklyReview,
    DecisionAdherenceKind,
    planOf,
    reviewEntryDateOf,
    reviewSubmitPayload,
    ViolationOfferKind,
    violationsFromOf,
    type WeeklyReviewAccountInput,
    type WeeklyReviewDecisionRow,
    type WeeklyReviewDraft,
    WeeklyReviewEntryKind,
    type WeeklyReviewLastDecision,
    WeeklyReviewSizingKind,
    type WeeklyReviewSnapshotRow,
    type WeeklyReviewSnapshotValues,
    type WeeklyReviewText,
    type WeeklyReviewViolationOffer,
    type WeeklyReviewViolationRow,
    weeklyReviewWindowOf,
} from './weeklyReviewModel';

const EMPTY_ACCOUNTS: WeeklyReviewAccountInput[] = [];
const EMPTY_IDS: ReadonlySet<string> = new Set();
const EMPTY_MAP = new Map();
const EMPTY_STAGES: { accountId: string; stage: AccountStage }[] = [];
const EMPTY_VIOLATIONS: WeeklyReviewViolationRow[] = [];

enum ReviewRowStatus {
    Incomplete = 'incomplete',
    NeedsFixes = 'needs-fixes',
    NotUpdated = 'not-updated',
    Ready = 'ready',
    Recorded = 'recorded',
}

type WeeklyReviewAccountRow = ReturnType<
    typeof buildWeeklyReview
>['rows'][number];

export function WeeklyReviewView() {
    const text = useText('propAccountPages.review');
    const { format, t } = text;
    const engineText = useText('propEngine');
    const accountsText = useText('propAccounts');
    const detailText = useText('propAccountDetail');
    const api = useTRPC();
    const accountsQuery = useQuery(
        api.propAccounts.account.list.queryOptions({}),
    );
    const snapshotsQuery = useQuery(
        api.propAccounts.snapshot.latestForAll.queryOptions(),
    );
    const decisionsQuery = useQuery(
        api.propAccounts.decision.latestForAll.queryOptions(),
    );
    const eventsQuery = useQuery(
        api.propAccounts.event.list.queryOptions(EVENT_LIST_INPUT),
    );
    const payoutsQuery = useQuery(
        api.propAccounts.payout.list.queryOptions(LEDGER_LIST_INPUT),
    );
    const rulebookQuery = useQuery(
        api.propAccounts.rulebook.get.queryOptions(),
    );
    const today = useTodayIsoDate();
    const refreshAfter = useRefreshAfter();
    const submission = useMutation(
        api.propAccounts.review.submit.mutationOptions(),
    );

    const [valuesByAccount, setValuesByAccount] =
        useState<ReadonlyMap<string, SnapshotFormValues>>(EMPTY_MAP);
    const [acceptedHeadlines, setAcceptedHeadlines] =
        useState<ReadonlyMap<string, number>>(EMPTY_MAP);
    const [confirmedUnchanged, setConfirmedUnchanged] = useState<
        ReadonlySet<string>
    >(new Set());
    const [leftFields, setLeftFields] =
        useState<ReadonlyMap<string, ReadonlySet<string>>>(EMPTY_MAP);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const isSubmittingReference = useRef(false);
    const [loggingAccountId, setLoggingAccountId] = useState<null | string>(
        null,
    );
    const [correctingAccountId, setCorrectingAccountId] = useState<
        null | string
    >(null);
    useOnLeave(() => {
        setLoggingAccountId(null);
        setCorrectingAccountId(null);
    });
    const [activeAccountId, setActiveAccountId] = useState<null | string>(null);
    const activeHeadingReference = useRef<HTMLHeadingElement>(null);
    const isHeadingFocusPendingReference = useRef(false);

    useEffect(() => {
        if (!isHeadingFocusPendingReference.current) return;
        isHeadingFocusPendingReference.current = false;
        activeHeadingReference.current?.focus();
    }, [activeAccountId]);

    const accounts = useMemo(
        () =>
            (accountsQuery.data ?? EMPTY_ACCOUNTS).flatMap(
                weeklyReviewAccountOf,
            ),
        [accountsQuery.data],
    );

    const plansById = useMemo(() => {
        const map = new Map<string, Plan>();
        for (const account of accounts) {
            const plan = planOf(account);
            if (plan !== null) map.set(account.id, plan);
        }
        return map;
    }, [accounts]);

    const latestSnapshots = useMemo(
        () =>
            new Map(
                (snapshotsQuery.data ?? []).map(
                    (row): [string, WeeklyReviewSnapshotRow] => [
                        row.accountId,
                        row,
                    ],
                ),
            ),
        [snapshotsQuery.data],
    );

    const latestDecisions = useMemo(
        () =>
            new Map(
                (decisionsQuery.data ?? []).map(
                    (row): [string, WeeklyReviewDecisionRow] => [
                        row.accountId,
                        {
                            acceptedRiskCents: row.acceptedRiskCents,
                            actualRiskCents: row.actualRiskCents,
                            decidedOn: row.decidedOn,
                            id: row.id,
                        },
                    ],
                ),
            ),
        [decisionsQuery.data],
    );

    const isHeld = useIsPagePending();
    const rulebook = isHeld ? undefined : rulebookQuery.data;
    const reviewAsOf =
        rulebook === undefined
            ? null
            : weeklyReviewWindowOf(today, rulebook).asOf;
    const alreadyRecordedIds = useMemo(
        () =>
            reviewAsOf === null
                ? EMPTY_IDS
                : new Set(
                      latestSnapshots
                          .entries()
                          .filter(
                              ([, snapshot]) =>
                                  compareText(snapshot.asOf, reviewAsOf) >= 0,
                          )
                          .map(([accountId]) => accountId),
                  ),
        [latestSnapshots, reviewAsOf],
    );
    const stagesQuery = useQuery(
        api.propAccounts.review.stagesOn.queryOptions(
            reviewAsOf === null ? skipToken : { asOf: reviewAsOf },
        ),
    );
    const payouts = payoutsQuery.data;
    const datedTodayIds = useMemo(
        () =>
            reviewAsOf === null || payouts === undefined || reviewAsOf === today
                ? EMPTY_IDS
                : new Set(
                      accounts
                          .filter(
                              (account) =>
                                  reviewEntryDateOf(account, reviewAsOf, {
                                      payouts,
                                      today,
                                  }) === today,
                          )
                          .map((account) => account.id),
                  ),
        [accounts, payouts, reviewAsOf, today],
    );
    const stagesTodayQuery = useQuery(
        api.propAccounts.review.stagesOn.queryOptions(
            datedTodayIds.size === 0 ? skipToken : { asOf: today },
        ),
    );
    const stagesOnAsOf = useMemo(
        () =>
            new Map(
                [
                    ...(stagesQuery.data ?? EMPTY_STAGES).filter(
                        (entry) => !datedTodayIds.has(entry.accountId),
                    ),
                    ...(datedTodayIds.size === 0
                        ? EMPTY_STAGES
                        : (stagesTodayQuery.data ?? EMPTY_STAGES)
                    ).filter((entry) => datedTodayIds.has(entry.accountId)),
                ].map((entry): [string, AccountStage] => [
                    entry.accountId,
                    entry.stage,
                ]),
            ),
        [datedTodayIds, stagesQuery.data, stagesTodayQuery.data],
    );
    const violationsFrom = useMemo(
        () =>
            rulebook === undefined ||
            accountsQuery.data === undefined ||
            decisionsQuery.data === undefined
                ? null
                : violationsFromOf({
                      accounts,
                      latestDecisions,
                      rulebook,
                      today,
                  }),
        [
            accounts,
            accountsQuery.data,
            decisionsQuery.data,
            latestDecisions,
            rulebook,
            today,
        ],
    );
    const violationsQuery = useQuery(
        api.propAccounts.violation.list.queryOptions(
            violationsFrom === null
                ? skipToken
                : { occurredFrom: violationsFrom },
            { placeholderData: keepPreviousData },
        ),
    );
    const violations = violationsQuery.data ?? EMPTY_VIOLATIONS;

    const { drafts, invalidEntries } = useMemo(() => {
        const validDrafts = new Map<string, WeeklyReviewDraft>();
        const invalid = new Map<string, readonly SnapshotFieldIssue[]>();
        for (const [accountId, values] of valuesByAccount) {
            const account = accounts.find(
                (candidate) => candidate.id === accountId,
            );
            const plan = plansById.get(accountId);
            const stage = stagesOnAsOf.get(accountId);
            if (
                account === undefined ||
                plan === undefined ||
                stage === undefined ||
                alreadyRecordedIds.has(accountId)
            ) {
                continue;
            }
            const rules = snapshotFieldRules(plan, stage);
            const parsed = parseSnapshotForm(values, rules);
            if (parsed.kind === SnapshotFormResultKind.Valid) {
                validDrafts.set(accountId, parsed.snapshot);
            } else {
                invalid.set(accountId, parsed.issues);
            }
        }
        return { drafts: validDrafts, invalidEntries: invalid };
    }, [
        accounts,
        alreadyRecordedIds,
        plansById,
        stagesOnAsOf,
        valuesByAccount,
    ]);

    const isUnrecorded = (accountId: string) =>
        !alreadyRecordedIds.has(accountId);
    useBlockNavigationWhile(
        valuesByAccount
            .entries()
            .some(
                ([accountId, values]) =>
                    isUnrecorded(accountId) && isAnyValueTyped(values),
            ) ||
            confirmedUnchanged.values().some(isUnrecorded) ||
            acceptedHeadlines.keys().some(isUnrecorded),
    );

    const events = eventsQuery.data;
    const hasEveryStage = plansById.keys().every((id) => stagesOnAsOf.has(id));

    const result = useMemo(() => {
        if (
            rulebook === undefined ||
            events === undefined ||
            payouts === undefined ||
            !hasEveryStage
        ) {
            return null;
        }
        return buildWeeklyReview(text, accountsText, engineText, {
            accounts,
            confirmedUnchanged,
            drafts,
            events,
            invalidEntries,
            latestDecisions,
            latestSnapshots,
            payouts,
            rulebook,
            stagesOnAsOf,
            today,
            violations,
        });
    }, [
        text,
        accountsText,
        engineText,
        accounts,
        confirmedUnchanged,
        drafts,
        events,
        hasEveryStage,
        invalidEntries,
        latestDecisions,
        latestSnapshots,
        payouts,
        rulebook,
        stagesOnAsOf,
        today,
        violations,
    ]);

    const queries = [
        accountsQuery,
        snapshotsQuery,
        decisionsQuery,
        eventsQuery,
        payoutsQuery,
        rulebookQuery,
        stagesQuery,
        stagesTodayQuery,
        violationsQuery,
    ];
    const hasUnloadedError = queries.some(
        (query) => query.isError && query.data === undefined,
    );

    if (hasUnloadedError) {
        return (
            <QueryErrorNotice
                canRetry
                message={t('loadFailedDetail')}
                title={t('loadFailed')}
            />
        );
    }

    if (
        result === null ||
        accountsQuery.isPending ||
        snapshotsQuery.isPending ||
        decisionsQuery.isPending ||
        eventsQuery.isPending ||
        payoutsQuery.isPending ||
        rulebookQuery.isPending ||
        stagesQuery.isPending ||
        violationsQuery.isPending
    ) {
        return isHeld ? (
            <PendingWeeklyReview />
        ) : (
            <PendingPage>
                <PendingWeeklyReview />
            </PendingPage>
        );
    }

    const hasRefreshError = queries.some(
        (query) => query.isError && query.data !== undefined,
    );

    const acceptedAccountIds = acceptedAccountIdsOf(
        result.rows,
        acceptedHeadlines,
    );

    const valuesFor = (accountId: string): SnapshotFormValues => {
        const existing = valuesByAccount.get(accountId);
        if (existing !== undefined && !alreadyRecordedIds.has(accountId)) {
            return existing;
        }
        const row = result.rows.find((entry) => entry.accountId === accountId);
        const plan = plansById.get(accountId);
        const values = emptySnapshotFormValues(result.asOf);
        return row === undefined || plan === undefined
            ? values
            : formValuesFromDraft(
                  values,
                  row.prefill,
                  snapshotFieldRules(plan, row.stageOnAsOf),
              );
    };

    const shownIssuesOf = (
        row: WeeklyReviewAccountRow,
    ): readonly SnapshotFieldIssue[] =>
        row.parseIssues.filter(
            ({ field }) => leftFields.get(row.accountId)?.has(field) === true,
        );

    const onFieldChange = (
        accountId: string,
        field: SnapshotField,
        value: string,
    ) => {
        const next = new Map(valuesByAccount);
        const values = valuesFor(accountId);
        next.set(accountId, {
            ...(next.has(accountId) ? values : withoutAskedAgain(values)),
            [field]: value,
        });
        setValuesByAccount(next);
    };

    const submit = async () => {
        if (isSubmittingReference.current) return;
        const payload = reviewSubmitPayload(result, acceptedAccountIds);
        if (payload.snapshots.length === 0) return;
        const recordedIds = new Set(
            payload.snapshots.map((snapshot) => snapshot.accountId),
        );
        isSubmittingReference.current = true;
        setIsSubmitting(true);
        try {
            let isSaved = false;
            try {
                await submission.mutateAsync({
                    asOf: payload.asOf,
                    decisions: payload.decisions.map((decision) => ({
                        ...decision,
                        acceptedRungsCents: [...decision.acceptedRungsCents],
                    })),
                    snapshots: [...payload.snapshots],
                });
                isSaved = true;
                toast.success(
                    t('recorded', {
                        count: payload.snapshots.length,
                        snapshots: String(payload.snapshots.length),
                    }),
                );
            } catch (error) {
                toast.error(errorTextOf(t, error));
            }
            try {
                await refreshAfter(
                    isSaved ? PropChange.Review : PropChange.Anything,
                );
            } catch (error) {
                toast.error(errorTextOf(t, error));
            }
            if (!isSaved) return;
            setValuesByAccount(
                (current) =>
                    new Map(
                        [...current].filter(([id]) => !recordedIds.has(id)),
                    ),
            );
            setAcceptedHeadlines(
                (current) =>
                    new Map(
                        [...current].filter(([id]) => !recordedIds.has(id)),
                    ),
            );
            setConfirmedUnchanged((current) => current.difference(recordedIds));
        } finally {
            isSubmittingReference.current = false;
            setIsSubmitting(false);
        }
    };

    const activeRow =
        result.rows.find((row) => row.accountId === activeAccountId) ??
        result.rows[0];

    const progress = reviewProgressOf(result.rows);
    const correctedAccount = accounts.find(
        (account) => account.id === correctingAccountId,
    );
    const correctedSnapshot = snapshotsQuery.data?.find(
        (snapshot) => snapshot.accountId === correctingAccountId,
    );
    const correcting =
        correctedAccount === undefined || correctedSnapshot === undefined
            ? null
            : { account: correctedAccount, snapshot: correctedSnapshot };

    const stepToAccount = (accountId: string) => {
        isHeadingFocusPendingReference.current = true;
        setActiveAccountId(accountId);
    };

    return (
        <div className="flex flex-col gap-6">
            {hasRefreshError && (
                <StatusRow
                    actions={<RetryFailedLoads />}
                    detail={t('refreshFailedDetail')}
                    title={t('refreshFailed')}
                    tone={StatusTone.Warn}
                />
            )}
            {activeRow === undefined ? (
                <EmptyStatePanel
                    action={
                        <Button asChild>
                            <Link href={routes.propCalculator.accounts.new}>
                                <Plus />
                                {t('emptyAction')}
                            </Link>
                        </Button>
                    }
                    description={t('emptyDescription')}
                    icon={THING_ICON[Thing.WeeklyReview]}
                    title={t('emptyTitle')}
                />
            ) : (
                <div className="grid gap-6 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
                    <ReviewAccountNav
                        activeAccountId={activeRow.accountId}
                        onSelect={setActiveAccountId}
                        rows={result.rows}
                        statusOf={(row) =>
                            reviewRowStatusOf(
                                row,
                                valuesByAccount,
                                shownIssuesOf(row),
                            )
                        }
                    />
                    <div className="min-w-0">
                        {result.rows.map((row, index) => {
                            const plan = plansById.get(row.accountId) ?? null;
                            const rules =
                                plan === null
                                    ? []
                                    : snapshotFieldRules(
                                          plan,
                                          row.stageOnAsOf,
                                      ).filter(
                                          (rule) =>
                                              rule.field !== SnapshotField.AsOf,
                                      );
                            const isAccepted = acceptedAccountIds.has(
                                row.accountId,
                            );
                            const isAlreadyRecorded = alreadyRecordedIds.has(
                                row.accountId,
                            );
                            const isActive =
                                row.accountId === activeRow.accountId;
                            const previous = result.rows[index - 1];
                            const next = result.rows[index + 1];
                            const { sizing } = row;
                            const values = valuesFor(row.accountId);
                            const isEntered = valuesByAccount.has(
                                row.accountId,
                            );
                            const areWarningsShown =
                                isEntered ||
                                confirmedUnchanged.has(row.accountId);
                            const previousSnapshot = latestSnapshots.get(
                                row.accountId,
                            );
                            const previousValues =
                                previousSnapshot === undefined || !isEntered
                                    ? null
                                    : formValuesFromDraft(
                                          emptySnapshotFormValues(result.asOf),
                                          previousSnapshot,
                                          rules,
                                      );
                            const sizingSummary = (
                                <SizingSummary
                                    balanceDate={row.unchangedSince ?? row.asOf}
                                    diffCents={row.diffCents}
                                    sizing={sizing}
                                />
                            );
                            return (
                                <ToolPanel
                                    actions={
                                        isAlreadyRecorded ? (
                                            <Button
                                                onClick={() => {
                                                    setCorrectingAccountId(
                                                        row.accountId,
                                                    );
                                                }}
                                                size="sm"
                                                type="button"
                                                variant="outline"
                                            >
                                                <Pencil />
                                                {t('editRecorded')}
                                            </Button>
                                        ) : undefined
                                    }
                                    className={cn(!isActive && 'hidden')}
                                    contentClassName="gap-4"
                                    description={t(
                                        isAlreadyRecorded
                                            ? 'alreadyRecorded'
                                            : 'balanceOf',
                                        { date: format.date(row.asOf) },
                                    )}
                                    hidden={!isActive}
                                    key={row.accountId}
                                    title={<bdi>{row.label}</bdi>}
                                    titleReference={
                                        isActive
                                            ? activeHeadingReference
                                            : undefined
                                    }
                                >
                                    {isAlreadyRecorded ? (
                                        <>
                                            {sizingSummary}
                                            <RecordedValues
                                                draft={row.draft}
                                                rules={rules}
                                            />
                                        </>
                                    ) : (
                                        <div
                                            onBlur={({ target }) => {
                                                const field = rules.find(
                                                    (rule) =>
                                                        target.id ===
                                                        `snapshot-${row.accountId}-${rule.field}`,
                                                )?.field;
                                                if (field === undefined) return;
                                                setLeftFields((current) =>
                                                    new Map(current).set(
                                                        row.accountId,
                                                        new Set(
                                                            current.get(
                                                                row.accountId,
                                                            ),
                                                        ).add(field),
                                                    ),
                                                );
                                            }}
                                        >
                                            <SnapshotFields
                                                areOptionalFieldsFolded
                                                fieldWarnings={
                                                    areWarningsShown
                                                        ? row.fieldWarnings
                                                        : []
                                                }
                                                formIssues={row.blockedMessages}
                                                formWarnings={
                                                    areWarningsShown
                                                        ? row.formWarnings
                                                        : []
                                                }
                                                hintDisplay={
                                                    SnapshotHintDisplay.Popover
                                                }
                                                idPrefix={row.accountId}
                                                issues={shownIssuesOf(row)}
                                                labelOf={(field) =>
                                                    entryFieldLabelOf(
                                                        text,
                                                        accountsText,
                                                        field,
                                                        row.asOf,
                                                        result.asOf,
                                                    )
                                                }
                                                noteOf={(field) =>
                                                    previousSnapshot ===
                                                    undefined
                                                        ? null
                                                        : entryNoteOf({
                                                              detailText,
                                                              field,
                                                              previous:
                                                                  previousSnapshot,
                                                              previousValues,
                                                              row,
                                                              text,
                                                              value: values[
                                                                  field
                                                              ],
                                                          })
                                                }
                                                onChange={(field, value) => {
                                                    onFieldChange(
                                                        row.accountId,
                                                        field,
                                                        value,
                                                    );
                                                }}
                                                rules={rules}
                                                tracking={
                                                    AccountTracking.Modeled
                                                }
                                                unfoldedFields={
                                                    previousSnapshot ===
                                                    undefined
                                                        ? undefined
                                                        : filledFieldsOf(
                                                              previousSnapshot,
                                                          )
                                                }
                                                values={values}
                                            />
                                        </div>
                                    )}
                                    {row.entryKind ===
                                        WeeklyReviewEntryKind.Unchanged && (
                                        <UnchangedControl
                                            blockReason={
                                                row.unchangedBlockReason
                                            }
                                            isBlocked={row.isBlocked}
                                            isConfirmed={confirmedUnchanged.has(
                                                row.accountId,
                                            )}
                                            onToggle={(checked) => {
                                                const nextIds = new Set(
                                                    confirmedUnchanged,
                                                );
                                                if (checked) {
                                                    nextIds.add(row.accountId);
                                                } else {
                                                    nextIds.delete(
                                                        row.accountId,
                                                    );
                                                }
                                                setConfirmedUnchanged(nextIds);
                                            }}
                                            rowId={row.accountId}
                                            since={row.unchangedSince}
                                        />
                                    )}
                                    {isBalanceOfToday(row, result.asOf) && (
                                        <InfoNote>
                                            {t('storedUnder', {
                                                date: format.date(row.asOf),
                                            })}
                                        </InfoNote>
                                    )}
                                    <MissingFieldsLine
                                        isShown={
                                            isEntered ||
                                            row.entryKind ===
                                                WeeklyReviewEntryKind.Unchanged
                                        }
                                        labels={row.missingFieldLabels}
                                    />
                                    <div className="flex flex-col gap-1 border-t border-border pt-4 text-sm">
                                        {!isAlreadyRecorded && sizingSummary}
                                        <LastDecisionLine
                                            decision={row.lastDecision}
                                        />
                                        <WeekViolations
                                            violations={row.violations}
                                            weekStart={result.weekStart}
                                            windowEnd={result.windowEnd}
                                        />
                                    </div>
                                    <LogViolationSection
                                        accountId={row.accountId}
                                        isOpen={
                                            loggingAccountId === row.accountId
                                        }
                                        label={row.label}
                                        offer={row.violationOffer}
                                        onClose={() => {
                                            setLoggingAccountId(null);
                                        }}
                                        onOpen={() => {
                                            setLoggingAccountId(row.accountId);
                                        }}
                                    />
                                    {row.isRecorded &&
                                        sizing.kind ===
                                            WeeklyReviewSizingKind.Ready && (
                                            <CheckboxCard
                                                checked={isAccepted}
                                                id={`accept-${row.accountId}`}
                                                label={t('accept')}
                                                onCheckedChange={(
                                                    isChecked,
                                                ) => {
                                                    const nextHeadlines =
                                                        new Map(
                                                            acceptedHeadlines,
                                                        );
                                                    if (isChecked) {
                                                        nextHeadlines.set(
                                                            row.accountId,
                                                            sizing.headlineRiskCents,
                                                        );
                                                    } else {
                                                        nextHeadlines.delete(
                                                            row.accountId,
                                                        );
                                                    }
                                                    setAcceptedHeadlines(
                                                        nextHeadlines,
                                                    );
                                                }}
                                            />
                                        )}
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <Button
                                            disabled={previous === undefined}
                                            onClick={() => {
                                                if (previous !== undefined) {
                                                    stepToAccount(
                                                        previous.accountId,
                                                    );
                                                }
                                            }}
                                            size="sm"
                                            type="button"
                                            variant="outline"
                                        >
                                            <ChevronLeft />
                                            {t('navigation.previous')}
                                        </Button>
                                        <span className="text-xs text-muted-foreground tabular-nums max-md:order-first max-md:basis-full max-md:text-center">
                                            {t('navigation.position', {
                                                position: String(index + 1),
                                                total: String(
                                                    result.rows.length,
                                                ),
                                            })}
                                        </span>
                                        <Button
                                            disabled={next === undefined}
                                            onClick={() => {
                                                if (next !== undefined) {
                                                    stepToAccount(
                                                        next.accountId,
                                                    );
                                                }
                                            }}
                                            size="sm"
                                            type="button"
                                            variant="outline"
                                        >
                                            {t('navigation.next')}
                                            <ChevronRight />
                                        </Button>
                                    </div>
                                </ToolPanel>
                            );
                        })}
                    </div>
                </div>
            )}
            <div className="flex flex-col gap-2 empty:hidden">
                {result.notUpdatedNotice !== null && (
                    <InfoNote>{result.notUpdatedNotice}</InfoNote>
                )}
                {result.ledgerOnlyExcludedCount > 0 && (
                    <InfoNote>
                        {t('ledgerOnly', {
                            accounts: String(result.ledgerOnlyExcludedCount),
                            count: result.ledgerOnlyExcludedCount,
                        })}
                    </InfoNote>
                )}
            </div>
            {result.corruptRows.length > 0 && (
                <QueryErrorNotice
                    items={result.corruptRows.map((row) => ({
                        key: row.accountId,
                        text: `${row.label}: ${row.reasons.join('; ')}`,
                    }))}
                    title={t('skipped', {
                        accounts: String(result.corruptRows.length),
                        count: result.corruptRows.length,
                    })}
                />
            )}
            {result.adherence.measured + result.adherence.notRecorded > 0 && (
                <AdherenceSummary
                    adherence={result.adherence}
                    stepCents={result.adherenceStepCents}
                />
            )}
            {activeRow !== undefined && (
                <SaveBar
                    message={t('progress', progress)}
                    save={
                        <Button
                            disabled={
                                progress.ready === 0 ||
                                isSubmitting ||
                                submission.isPending ||
                                hasRefreshError
                            }
                            onClick={() => {
                                void submit();
                            }}
                        >
                            {t('submit')}
                        </Button>
                    }
                />
            )}
            {correcting !== null && (
                <BalanceDialog
                    accountId={correcting.account.id}
                    context={{
                        account: {
                            ...correcting.account,
                            liveStartBalanceCents:
                                correcting.account.liveStartBalanceCents ===
                                null
                                    ? null
                                    : usdCents(
                                          correcting.account
                                              .liveStartBalanceCents,
                                      ),
                        },
                        events: (events ?? []).filter(
                            (event) =>
                                event.accountId === correcting.account.id,
                        ),
                        payouts: (payouts ?? []).filter(
                            (payout) =>
                                payout.accountId === correcting.account.id,
                        ),
                        plan: plansById.get(correcting.account.id) ?? null,
                        previous: null,
                    }}
                    editing={correcting.snapshot}
                    isOpen
                    onClose={() => {
                        setCorrectingAccountId(null);
                    }}
                    onFailure={(error) => {
                        toast.error(errorTextOf(t, error));
                    }}
                />
            )}
        </div>
    );
}

function acceptedAccountIdsOf(
    rows: readonly WeeklyReviewAccountRow[],
    acceptedHeadlines: ReadonlyMap<string, number>,
): ReadonlySet<string> {
    return new Set(
        rows.flatMap((row) =>
            row.sizing.kind === WeeklyReviewSizingKind.Ready &&
            acceptedHeadlines.get(row.accountId) ===
                row.sizing.headlineRiskCents
                ? row.accountId
                : [],
        ),
    );
}

function AdherenceSummary({
    adherence,
    stepCents,
}: {
    readonly adherence: DecisionAdherence;
    readonly stepCents: number;
}) {
    const { format, t } = useText('propAccountPages.review');
    const accountsText = useText('propAccounts');
    return (
        <ToolPanel
            contentClassName="gap-1"
            info={
                <p>
                    {t('adherence.info', {
                        note: accountsPartText(
                            accountsText,
                            accountsMessage('metricNote.adherenceStep'),
                        ),
                        step: usdCentsText(format, usdCents(stepCents)),
                    })}
                </p>
            }
            title={t('adherence.title')}
        >
            <p className="m-0 flex items-center gap-2 text-sm font-medium">
                {adherence.rate === 1 && (
                    <CircleCheck aria-hidden className="size-4 shrink-0" />
                )}
                {adherence.rate === null
                    ? t('adherence.rateMissing')
                    : t('adherence.rate', {
                          followed: String(adherence.followed),
                          measured: String(adherence.measured),
                          rate: format.percent(adherence.rate),
                      })}
            </p>
            {adherence.notRecorded > 0 && (
                <p className="m-0 text-sm text-muted-foreground">
                    {t('adherence.notRecorded', {
                        count: adherence.notRecorded,
                        decisions: String(adherence.notRecorded),
                    })}
                </p>
            )}
        </ToolPanel>
    );
}

function entryFieldLabelOf(
    { format, t }: WeeklyReviewText,
    accountsText: AccountsText,
    field: SnapshotField,
    entryDate: string,
    reviewAsOf: string,
): string {
    const label = snapshotFieldLabel(accountsText, field);
    return entryDate !== reviewAsOf && field === SnapshotField.Balance
        ? t('fieldOnDate', { date: format.date(entryDate), field: label })
        : label;
}

function entryNoteOf({
    detailText,
    field,
    previous,
    previousValues,
    row,
    text,
    value,
}: {
    readonly detailText: AccountDetailText;
    readonly field: SnapshotField;
    readonly previous: WeeklyReviewSnapshotRow;
    readonly previousValues: null | SnapshotFormValues;
    readonly row: WeeklyReviewAccountRow;
    readonly text: WeeklyReviewText;
    readonly value: string;
}): null | string {
    if (value === '') {
        return row.hasRestarted
            ? null
            : previousValueNoteOf(detailText, previous, field);
    }
    return value === previousValues?.[field]
        ? text.t('stillFrom', { date: text.format.date(previous.asOf) })
        : null;
}

function errorTextOf(t: WeeklyReviewText['t'], error: unknown): string {
    return error instanceof Error ? error.message : t('saveFailed');
}

function fieldTextOf(input: SnapshotInputKind, value: number | string): string {
    return typeof value === 'string' || input !== SnapshotInputKind.Money
        ? String(value)
        : usdCentsToText(usdCents(value));
}

function filledFieldsOf(
    draft: WeeklyReviewSnapshotValues,
): ReadonlySet<SnapshotField> {
    return new Set(
        Object.values(SnapshotField).filter(
            (field) => field !== SnapshotField.AsOf && draft[field] !== null,
        ),
    );
}

function formValuesFromDraft(
    base: SnapshotFormValues,
    draft: WeeklyReviewSnapshotValues,
    rules: readonly SnapshotFieldRule[],
): SnapshotFormValues {
    const values = { ...base };
    for (const rule of rules) {
        if (rule.field === SnapshotField.AsOf) continue;
        const value = draft[rule.field];
        values[rule.field] =
            value === null ? '' : fieldTextOf(rule.input, value);
    }
    return values;
}

function isBalanceOfToday(
    row: WeeklyReviewAccountRow,
    reviewAsOf: string,
): boolean {
    return (
        row.entryKind !== WeeklyReviewEntryKind.AlreadyRecorded &&
        row.asOf !== reviewAsOf
    );
}

function LastDecisionLine({
    decision,
}: {
    readonly decision: null | WeeklyReviewLastDecision;
}) {
    const { format, t } = useText('propAccountPages.review');
    if (decision === null) return null;
    const accepted = usdCentsText(format, usdCents(decision.acceptedRiskCents));
    const line = {
        adherence: t(`lastDecision.adherence.${decision.adherence}`),
        date: format.date(decision.decidedOn),
    };
    return (
        <p className="text-sm">
            {t(
                decision.adherence === DecisionAdherenceKind.NotFollowed &&
                    !decision.isAboveAccepted
                    ? 'lastDecision.lineBelow'
                    : 'lastDecision.line',
                line,
            )}
            <span className="ml-1 text-muted-foreground">
                {decision.actualRiskCents === null
                    ? t('lastDecision.accepted', { accepted })
                    : t('lastDecision.acceptedAndActual', {
                          accepted,
                          actual: usdCentsText(
                              format,
                              usdCents(decision.actualRiskCents),
                          ),
                      })}
            </span>
        </p>
    );
}

function LogViolationSection({
    accountId,
    isOpen,
    label,
    offer,
    onClose,
    onOpen,
}: {
    readonly accountId: string;
    readonly isOpen: boolean;
    readonly label: string;
    readonly offer: WeeklyReviewViolationOffer;
    readonly onClose: () => void;
    readonly onOpen: () => void;
}) {
    const { t } = useText('propAccountPages.review');
    const buttonRef = useRef<HTMLButtonElement>(null);
    const noticeRef = useRef<HTMLParagraphElement>(null);
    const wasOpenRef = useRef(false);
    const isLogged = offer.kind === ViolationOfferKind.AlreadyLogged;
    const wasLoggedRef = useRef(isLogged);

    useEffect(() => {
        if (!isOpen && wasOpenRef.current) buttonRef.current?.focus();
        wasOpenRef.current = isOpen;
    }, [isOpen]);

    useEffect(() => {
        if (isLogged && !wasLoggedRef.current) noticeRef.current?.focus();
        wasLoggedRef.current = isLogged;
    }, [isLogged]);

    switch (offer.kind) {
        case ViolationOfferKind.AlreadyLogged: {
            return (
                <p
                    className="text-sm text-muted-foreground"
                    ref={noticeRef}
                    role="status"
                    tabIndex={-1}
                >
                    {t('violations.alreadyLogged')}
                </p>
            );
        }
        case ViolationOfferKind.Available: {
            return (
                <div>
                    <Button
                        aria-label={t('violations.logFor', { account: label })}
                        onClick={onOpen}
                        ref={buttonRef}
                        type="button"
                        variant="outline"
                    >
                        {t('violations.log')}
                    </Button>
                    <Dialog
                        onOpenChange={(open) => {
                            if (!open) onClose();
                        }}
                        open={isOpen}
                    >
                        {isOpen && (
                            <ViolationForm
                                accountId={accountId}
                                decisions={[offer.decision]}
                                initial={offer.initial}
                                isDecisionLocked
                                onDone={onClose}
                                onFailure={(error) => {
                                    toast.error(errorTextOf(t, error));
                                }}
                            />
                        )}
                    </Dialog>
                </div>
            );
        }
        case ViolationOfferKind.None: {
            return null;
        }
    }
}

function MissingFieldsLine({
    isShown,
    labels,
}: {
    readonly isShown: boolean;
    readonly labels: readonly string[];
}) {
    const { t } = useText('propAccountPages.review');
    if (!isShown || labels.length === 0) return null;
    return (
        <p className="m-0 text-sm text-ink-muted">
            {t('missingFields', { fields: labels.join('; ') })}
        </p>
    );
}

const PENDING_SNAPSHOT_RULES: readonly SnapshotFieldRule[] = (
    findFirm(FirmId.TopStep)?.plans.slice(0, 1) ?? []
).flatMap((plan) =>
    snapshotFieldRules(plan, AccountStage.Funded).filter(
        (rule) => rule.field !== SnapshotField.AsOf,
    ),
);

function ignoreFieldChange(): void {
    return;
}

function isAnyValueTyped(values: SnapshotFormValues): boolean {
    return Object.values(SnapshotField).some(
        (field) => field !== SnapshotField.AsOf && values[field] !== '',
    );
}

function PendingReviewAccount() {
    const { t } = useText('propAccountPages.review');
    return (
        <ToolPanel
            contentClassName="gap-4"
            description={
                <PendingSentence
                    className="w-20"
                    write={(date) => t('balanceOf', { date })}
                />
            }
            title={<SkeletonText className="w-40" />}
        >
            <SnapshotFields
                areOptionalFieldsFolded
                fieldWarnings={[]}
                formIssues={[]}
                formWarnings={[]}
                hintDisplay={SnapshotHintDisplay.Popover}
                idPrefix="pending"
                isReadOnly
                issues={[]}
                onChange={ignoreFieldChange}
                rules={PENDING_SNAPSHOT_RULES}
                values={emptySnapshotFormValues('')}
            />
            <div className="flex flex-col gap-1 border-t border-border pt-4 text-sm">
                <p>{t('sizing.title')}</p>
                <p className="text-2xl font-semibold">
                    <SkeletonText className="w-24" />
                </p>
                <p>
                    <SkeletonText className="w-80" />{' '}
                    <SkeletonText className="w-20 md:hidden" />
                </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Button disabled size="sm" type="button" variant="outline">
                    <ChevronLeft />
                    {t('navigation.previous')}
                </Button>
                <span className="text-xs text-muted-foreground tabular-nums max-md:order-first max-md:basis-full max-md:text-center">
                    <PendingSentence
                        className="w-3"
                        write={(gap) =>
                            t('navigation.position', {
                                position: gap,
                                total: gap,
                            })
                        }
                    />
                </span>
                <Button disabled size="sm" type="button" variant="outline">
                    {t('navigation.next')}
                    <ChevronRight />
                </Button>
            </div>
        </ToolPanel>
    );
}

function PendingWeeklyReview() {
    const { t } = useText('propAccountPages.review');
    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-6 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
                <div className="md:hidden">
                    <Button
                        className="h-14 w-full justify-start"
                        disabled
                        type="button"
                        variant="outline"
                    >
                        <SkeletonText className="w-40" />
                    </Button>
                </div>
                <div className="flex items-start gap-2 self-start rounded-md bg-muted px-3 py-2 text-sm max-md:hidden">
                    <Circle
                        aria-hidden
                        className="mt-0.5 size-4 text-muted-foreground"
                    />
                    <span className="flex min-w-0 flex-col gap-0.5">
                        <span>
                            <SkeletonText className="w-32" />
                        </span>
                        <span className="text-xs">
                            <SkeletonText className="w-20" />
                        </span>
                    </span>
                </div>
                <div className="min-w-0">
                    <PendingReviewAccount />
                </div>
            </div>
            <SaveBar
                message={<SkeletonText className="w-40" />}
                save={<Button disabled>{t('submit')}</Button>}
            />
        </div>
    );
}

function RecordedValues({
    draft,
    rules,
}: {
    readonly draft: WeeklyReviewSnapshotValues;
    readonly rules: readonly SnapshotFieldRule[];
}) {
    const { format } = useText('propAccountPages.review');
    const accountsText = useText('propAccounts');
    return (
        <DetailList
            items={rules.flatMap(({ field, input }) => {
                if (field === SnapshotField.AsOf) return [];
                const value = draft[field];
                return value === null
                    ? []
                    : {
                          id: field,
                          label: snapshotFieldLabel(accountsText, field),
                          value:
                              typeof value === 'string'
                                  ? format.date(value)
                                  : input === SnapshotInputKind.Money
                                    ? usdCentsText(format, usdCents(value))
                                    : format.number(value),
                      };
            })}
        />
    );
}

function SizingSummary({
    balanceDate,
    diffCents,
    sizing,
}: {
    readonly balanceDate: string;
    readonly diffCents: null | number;
    readonly sizing: WeeklyReviewAccountRow['sizing'];
}) {
    const { format, t } = useText('propAccountPages.review');
    if (sizing.kind !== WeeklyReviewSizingKind.Ready) {
        return (
            <div className="flex flex-col gap-0.5">
                <p className="m-0 text-muted-foreground">{t('sizing.title')}</p>
                <p className="m-0 font-medium">
                    {t(`sizing.notReady.${sizing.kind}`, {
                        date: format.date(balanceDate),
                    })}
                </p>
            </div>
        );
    }
    return (
        <div className="flex flex-col gap-0.5 text-sm">
            <p className="m-0 text-muted-foreground">
                <TextWithInfo
                    info={t('sizing.assumptions')}
                    title={t('sizing.assumptionsTitle')}
                >
                    {t('sizing.title')}
                </TextWithInfo>
            </p>
            <p className="m-0 flex flex-wrap items-baseline gap-x-3">
                <span className="text-2xl font-semibold tabular-nums">
                    {usdCentsText(format, usdCents(sizing.headlineRiskCents))}
                </span>
                {diffCents !== null && (
                    <span className="text-muted-foreground tabular-nums">
                        {diffCents === 0
                            ? t('sizing.unchanged')
                            : t('sizing.change', {
                                  amount: signedUsdCentsText(
                                      format,
                                      usdCents(diffCents),
                                  ),
                              })}
                    </span>
                )}
            </p>
            <p className="m-0 text-xs text-muted-foreground">
                {sizing.headlineLabel}
            </p>
        </div>
    );
}

function UnchangedControl({
    blockReason,
    isBlocked,
    isConfirmed,
    onToggle,
    rowId,
    since,
}: {
    readonly blockReason: null | string;
    readonly isBlocked: boolean;
    readonly isConfirmed: boolean;
    readonly onToggle: (isChecked: boolean) => void;
    readonly rowId: string;
    readonly since: null | string;
}) {
    const { format, t } = useText('propAccountPages.review');
    return (
        <div className="flex flex-col gap-2 text-sm">
            {since !== null && (
                <p className="text-muted-foreground">
                    {t('unchangedSince', { date: format.date(since) })}
                </p>
            )}
            {blockReason !== null && <WarningNote>{blockReason}</WarningNote>}
            {!isBlocked && blockReason === null && (
                <CheckboxCard
                    checked={isConfirmed}
                    id={`unchanged-${rowId}`}
                    label={t('recordUnchanged')}
                    onCheckedChange={onToggle}
                />
            )}
        </div>
    );
}

function weeklyReviewAccountOf(account: {
    readonly accountSize: number;
    readonly currentPlanRulesFingerprint?: null | string;
    readonly dashboardConvention: WeeklyReviewAccountInput['dashboardConvention'];
    readonly firmId: null | string;
    readonly firstFundedTradeOn: null | string;
    readonly fundedOn: null | string;
    readonly id: string;
    readonly label: string;
    readonly liveStartBalanceCents: null | number;
    readonly optIns: WeeklyReviewAccountInput['optIns'];
    readonly personalRules: WeeklyReviewAccountInput['personalRules'];
    readonly planRulesFingerprint?: null | string;
    readonly planSerial: null | string;
    readonly purchasedOn: string;
    readonly readIssues: WeeklyReviewAccountInput['readIssues'];
    readonly stage: WeeklyReviewAccountInput['stage'];
    readonly status: WeeklyReviewAccountInput['status'];
    readonly tracking: WeeklyReviewAccountInput['tracking'];
}): WeeklyReviewAccountInput[] {
    return [
        {
            accountSize: account.accountSize,
            currentPlanRulesFingerprint:
                account.currentPlanRulesFingerprint ?? null,
            dashboardConvention: account.dashboardConvention,
            firmId: account.firmId,
            firstFundedTradeOn: account.firstFundedTradeOn,
            fundedOn: account.fundedOn,
            id: account.id,
            label: account.label,
            liveStartBalanceCents: account.liveStartBalanceCents,
            optIns: account.optIns,
            personalRules: account.personalRules,
            planRulesFingerprint: account.planRulesFingerprint ?? null,
            planSerial: account.planSerial,
            purchasedOn: account.purchasedOn,
            readIssues: account.readIssues,
            stage: account.stage,
            status: account.status,
            tracking: account.tracking,
        },
    ];
}

function WeekViolations({
    violations,
    weekStart,
    windowEnd,
}: {
    readonly violations: readonly WeeklyReviewViolationRow[];
    readonly weekStart: string;
    readonly windowEnd: string;
}) {
    const { format, t } = useText('propAccountPages.review');
    const accountsText = useText('propAccounts');
    const period = {
        from: format.date(weekStart),
        to: format.date(windowEnd),
    };
    if (violations.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                {t('violations.none', period)}
            </p>
        );
    }
    return (
        <div className="flex flex-col gap-1 text-sm">
            <p>{t('violations.period', period)}</p>
            <ul className="flex flex-col gap-1">
                {violations.map((violation) => (
                    <li key={violation.id}>
                        <span className="tabular-nums">
                            {format.date(violation.occurredOn)}
                        </span>
                        : {ruleViolationKindLabel(accountsText, violation.kind)}
                        {violation.costCents === null
                            ? ''
                            : ` ${t('violations.cost', { amount: usdCentsText(format, usdCents(violation.costCents)) })}`}
                        {violation.note !== null && (
                            <>
                                : <bdi>{violation.note}</bdi>
                            </>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}

const REVIEW_ROW_STATUS_ICON: Readonly<Record<ReviewRowStatus, ReactNode>> = {
    [ReviewRowStatus.Incomplete]: (
        <CircleDashed aria-hidden className="size-4" />
    ),
    [ReviewRowStatus.NeedsFixes]: (
        <CircleAlert aria-hidden className="size-4" />
    ),
    [ReviewRowStatus.NotUpdated]: <Circle aria-hidden className="size-4" />,
    [ReviewRowStatus.Ready]: <Save aria-hidden className="size-4" />,
    [ReviewRowStatus.Recorded]: <Check aria-hidden className="size-4" />,
};

function ReviewAccountNav({
    activeAccountId,
    onSelect,
    rows,
    statusOf,
}: {
    readonly activeAccountId: string;
    readonly onSelect: (accountId: string) => void;
    readonly rows: readonly WeeklyReviewAccountRow[];
    readonly statusOf: (row: WeeklyReviewAccountRow) => ReviewRowStatus;
}) {
    const { t } = useText('propAccountPages.review');
    return (
        <>
            <div className="md:hidden">
                <ToolbarSelect
                    className="h-14 w-full max-w-none justify-between py-2 text-left whitespace-normal md:h-14 md:w-full [&>span]:line-clamp-none [&>span]:whitespace-normal"
                    label={t('navigation.select')}
                    onValueChange={onSelect}
                    options={rows.map((row) => ({
                        label: (
                            <span className="flex min-w-0 flex-col">
                                <span className="wrap-anywhere">
                                    <bdi>{row.label}</bdi>
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {t(`navigation.status.${statusOf(row)}`)}
                                </span>
                            </span>
                        ),
                        value: row.accountId,
                    }))}
                    value={activeAccountId}
                />
            </div>
            <nav aria-label={t('navigation.label')} className="max-md:hidden">
                <ol className="flex flex-col gap-1">
                    {rows.map((row) => {
                        const status = statusOf(row);
                        const isActive = row.accountId === activeAccountId;
                        return (
                            <li key={row.accountId}>
                                <Button
                                    aria-current={isActive ? 'step' : undefined}
                                    className={cn(
                                        'h-auto w-full items-start justify-start gap-2 rounded-md px-3 py-2 text-left',
                                        isActive && 'bg-muted',
                                    )}
                                    onClick={() => {
                                        onSelect(row.accountId);
                                    }}
                                    type="button"
                                    variant="ghost"
                                >
                                    <span className="mt-0.5 text-muted-foreground">
                                        {REVIEW_ROW_STATUS_ICON[status]}
                                    </span>
                                    <span className="flex min-w-0 flex-col gap-0.5">
                                        <span className="font-medium wrap-anywhere whitespace-normal">
                                            <bdi>{row.label}</bdi>
                                        </span>
                                        <span className="text-xs font-normal text-muted-foreground">
                                            {t(`navigation.status.${status}`)}
                                        </span>
                                    </span>
                                </Button>
                            </li>
                        );
                    })}
                </ol>
            </nav>
        </>
    );
}

function reviewProgressOf(rows: readonly WeeklyReviewAccountRow[]) {
    const recorded = rows.filter(
        (row) => row.entryKind === WeeklyReviewEntryKind.AlreadyRecorded,
    ).length;
    const ready = rows.filter((row) => row.isRecorded).length;
    return {
        ready,
        recorded,
        toDo: rows.length - recorded - ready,
        total: rows.length,
    };
}

function reviewRowStatusOf(
    row: WeeklyReviewAccountRow,
    typedAccountIds: ReadonlyMap<string, SnapshotFormValues>,
    shownIssues: readonly SnapshotFieldIssue[],
): ReviewRowStatus {
    if (row.entryKind === WeeklyReviewEntryKind.AlreadyRecorded) {
        return ReviewRowStatus.Recorded;
    }
    if (row.isRecorded) return ReviewRowStatus.Ready;
    if (!row.isBlocked || !typedAccountIds.has(row.accountId)) {
        return ReviewRowStatus.NotUpdated;
    }
    return shownIssues.length > 0 || row.blockedMessages.length > 0
        ? ReviewRowStatus.NeedsFixes
        : ReviewRowStatus.Incomplete;
}
