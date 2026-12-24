import {
    type AccountsMessage,
    accountsMessage,
    type AccountsPart,
    AccountStage,
    centsPart,
    compareText,
    conjunctionPart,
    dollarsPart,
    findStoredFirm,
    joinedParts,
    PayoutStatus,
    PlanKeyResolutionKind,
    sumUsdCents,
    usdCents,
    type UsdCents,
    usdCentsFromDollars,
    usdCentsToDollars,
} from '~/lib/prop-accounts/core';
import {
    effectivePayoutRequest,
    LifetimeCapScope,
    PayoutGate,
    type Plan,
    type PlanId,
} from '~/lib/prop-calculator/core';

import { type AccountAlert } from './AccountAlert';
import {
    type AlertContext,
    type AlertSnapshotRow,
    grossDisclosureOf,
    isActive,
    type MonitoredAccount,
    paidLedgerTotal,
    type PayoutLedgerTotal,
    payoutsTakenOf,
    requestedLedgerTotal,
} from './AlertContext';
import { AlertKind } from './AlertKind';
import { AccountAlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

enum PoolIdentity {
    LedgerOnlyAtFirm = 'ledger-only-at-firm',
    OtherPlan = 'other-plan',
    SamePlan = 'same-plan',
    UnidentifiedAtFirm = 'unidentified-at-firm',
    UnresolvedSamePlan = 'unresolved-same-plan',
}

enum PoolRole {
    Certain = 'certain',
    MovedLive = 'moved-live',
    UnresolvedPlan = 'unresolved-plan',
}

const SENTENCE_SEPARATOR = '; ';
const POOLED_STAGES: ReadonlySet<AccountStage> = new Set([
    AccountStage.Funded,
    AccountStage.Live,
]);

interface CapPool {
    readonly ledgerOnly: readonly MonitoredAccount[];
    readonly members: readonly PoolMember[];
    readonly unidentifiedAccounts: number;
    readonly unreadableArchivedAccounts: number;
}

interface PoolMember {
    readonly isArchived: boolean;
    readonly monitored: MonitoredAccount;
    readonly role: PoolRole;
}

interface ReceivedPayouts {
    readonly accounts: number;
    readonly certainCents: UsdCents;
    readonly countedCents: UsdCents;
    readonly exclusions: readonly AccountsMessage[];
    readonly grossCounted: number;
    readonly movedLiveAccounts: number;
    readonly requestedCents: UsdCents;
    readonly requestedGrossCounted: number;
    readonly undatedGrossCounted: number;
    readonly undatedPaidPayouts: number;
    readonly unresolvedAccounts: number;
}

interface ScopeText {
    readonly outcome: AccountsMessage;
    readonly pool: AccountsMessage;
}

interface UnconfirmedCount {
    readonly full: AccountsMessage;
    readonly short: AccountsMessage;
}

type UndatedPaid = PayoutLedgerTotal & { readonly count: number };

export class LifetimeDollarCapRule extends AccountAlertRule {
    readonly kind = AlertKind.LifetimeDollarCapNear;

    protected evaluateAccount(
        monitored: MonitoredAccount,
        context: AlertContext,
    ): AccountAlert | null {
        if (
            !isActive(monitored) ||
            monitored.account.stage !== AccountStage.Funded ||
            monitored.plan.kind !== PlanKeyResolutionKind.Resolved
        ) {
            return null;
        }
        const plan = monitored.plan.plan;
        const cap = plan.lifetimeConclusion.maxLifetimePayoutDollars;
        const scope = plan.lifetimeConclusion.dollarCapScope;
        if (cap === null || scope === null) return null;
        const taken = payoutsTakenOf(monitored);
        const pool = capPoolOf(monitored, plan, scope, context);
        const received = receivedIn(pool);
        const text = scopeTextOf(scope);
        const tail = [text.outcome, text.pool, ...received.exclusions];
        const isAtCap = (cents: UsdCents): boolean =>
            plan.conclusionGate(taken, usdCentsToDollars(cents)) ===
            PayoutGate.LifetimeDollarCapReached;
        const capCents = usdCentsFromDollars(cap);
        const progressOf = (cents: UsdCents) => ({
            accounts: received.accounts,
            cap: centsPart(capCents),
            received: centsPart(cents),
        });
        const unconfirmed = unconfirmedCounts(received);
        if (isAtCap(received.certainCents)) {
            const uncounted = unconfirmed.map((entry) => entry.short);
            const reached = accountsMessage('lifetimeCap.reached', {
                ...progressOf(received.certainCents),
                uncounted: listOrNone(uncounted),
            });
            return this.alertFor(
                monitored,
                AlertSeverity.Critical,
                sentences([
                    reached,
                    accountsMessage('lifetimeCap.noFurtherPayout'),
                    ...tail,
                ]),
            );
        }
        const disclosures = grossDisclosureOf(
            received.grossCounted +
                received.requestedGrossCounted +
                received.undatedGrossCounted,
        );
        const progress = progressOf(received.countedCents);
        const counted = unconfirmed.map((entry) => entry.full);
        if (isAtCap(received.countedCents)) {
            const maybeReached = accountsMessage('lifetimeCap.maybeReached', {
                ...progress,
                counted: conjunctionPart([
                    ...grossCountOf(received),
                    ...counted,
                ]),
            });
            return this.alertFor(
                monitored,
                AlertSeverity.Warning,
                sentences([
                    maybeReached,
                    accountsMessage('lifetimeCap.warningOnly'),
                    ...tail,
                ]),
                disclosures,
            );
        }
        const committedCents = sumUsdCents([
            received.countedCents,
            received.requestedCents,
        ]);
        const rulebookRequest = usdCentsToDollars(
            usdCents(context.rulebook.payout.requestCents),
        );
        const request = effectivePayoutRequest(plan, rulebookRequest);
        const nextNetCents = usdCentsFromDollars(
            plan.payoutFromProfit(request, taken + requestedCountOf(monitored)),
        );
        if (!isAtCap(sumUsdCents([committedCents, nextNetCents]))) {
            const staleRequestNotice = staleRequestNoticeOf(pool);
            return staleRequestNotice === null
                ? null
                : this.alertFor(
                      monitored,
                      AlertSeverity.Warning,
                      sentences([staleRequestNotice, text.outcome, text.pool]),
                  );
        }
        const leftCents = usdCents(Math.max(0, capCents - committedCents));
        const reach = isAtCap(committedCents)
            ? accountsMessage('lifetimeCap.requestedReach')
            : nextPayoutReachOf(rulebookRequest, request, nextNetCents);
        const near = accountsMessage('lifetimeCap.near', {
            ...progress,
            counted: listOrNone(counted),
            left: centsPart(leftCents),
            requested:
                received.requestedCents > 0
                    ? centsPart(received.requestedCents)
                    : 'none',
        });
        return this.alertFor(
            monitored,
            AlertSeverity.Warning,
            sentences([near, reach, ...tail]),
            disclosures,
        );
    }
}

function afterMovedLiveOf(
    monitored: MonitoredAccount,
    cutoff: string,
): PayoutLedgerTotal {
    return paidLedgerTotal(
        monitored.payouts.filter(
            (payout) =>
                payout.paidOn !== null &&
                compareText(payout.paidOn, cutoff) >= 0,
        ),
    );
}

function anchoredFigure(
    ledger: PayoutLedgerTotal,
    snapshot: AlertSnapshotRow,
    afterSnapshot: PayoutLedgerTotal,
): PayoutLedgerTotal {
    if (snapshot.cumulativePayoutCents == null) return ledger;
    const anchored: PayoutLedgerTotal = {
        cents: sumUsdCents([
            snapshot.cumulativePayoutCents,
            afterSnapshot.cents,
        ]),
        grossCounted: afterSnapshot.grossCounted,
        netCents: sumUsdCents([
            snapshot.cumulativePayoutCents,
            afterSnapshot.netCents,
        ]),
    };
    const counted = largerFigure(anchored, ledger);
    return {
        ...counted,
        netCents: usdCents(Math.max(anchored.netCents, ledger.netCents)),
    };
}

function capFamilyOf(id: PlanId): string {
    return 'variant' in id ? `${id.firm}-${id.variant}` : id.firm;
}

function capPoolOf(
    monitored: MonitoredAccount,
    plan: Plan,
    scope: LifetimeCapScope,
    context: AlertContext,
): CapPool {
    switch (scope) {
        case LifetimeCapScope.PerAccount:
        case LifetimeCapScope.Unconfirmed: {
            return {
                ledgerOnly: [],
                members: [
                    { isArchived: false, monitored, role: PoolRole.Certain },
                ],
                unidentifiedAccounts: 0,
                unreadableArchivedAccounts: 0,
            };
        }
        case LifetimeCapScope.PerUserAcrossVariant: {
            return perUserPoolOf(plan, context);
        }
    }
}

function exclusionsOf(pool: CapPool): readonly AccountsMessage[] {
    const staleRequests = staleRequestsIn(pool);
    const movedLiveExclusions = movedLiveExclusionsIn(pool);
    const paidLedgerOnly = pool.ledgerOnly.filter(
        (monitored) => receivedOf(monitored).cents > 0,
    );
    const ledgerOnlyCents = sumUsdCents(
        paidLedgerOnly.map((monitored) => receivedOf(monitored).cents),
    );
    return [
        ...(pool.unidentifiedAccounts > 0
            ? [
                  accountsMessage('lifetimeCap.excluded.unidentified', {
                      count: pool.unidentifiedAccounts,
                  }),
              ]
            : []),
        ...(pool.unreadableArchivedAccounts > 0
            ? [
                  accountsMessage('lifetimeCap.excluded.unreadableArchived', {
                      count: pool.unreadableArchivedAccounts,
                  }),
              ]
            : []),
        ...(paidLedgerOnly.length > 0
            ? [
                  accountsMessage('lifetimeCap.excluded.ledgerOnly', {
                      amount: centsPart(ledgerOnlyCents),
                      count: paidLedgerOnly.length,
                  }),
              ]
            : []),
        ...(movedLiveExclusions.accounts > 0
            ? [
                  accountsMessage('lifetimeCap.excluded.afterMovedLive', {
                      amount: centsPart(movedLiveExclusions.cents),
                      count: movedLiveExclusions.accounts,
                  }),
              ]
            : []),
        ...(staleRequests.count > 0
            ? [
                  accountsMessage('lifetimeCap.excluded.staleRequests', {
                      amount: centsPart(staleRequests.cents),
                      count: staleRequests.count,
                  }),
              ]
            : []),
    ];
}

function figureOf(
    monitored: MonitoredAccount,
    role: PoolRole,
): PayoutLedgerTotal {
    return role === PoolRole.Certain && monitored.movedLiveOn !== null
        ? receivedBeforeOf(monitored, monitored.movedLiveOn)
        : receivedOf(monitored);
}

function grossCountOf(received: ReceivedPayouts): readonly AccountsMessage[] {
    return received.grossCounted > 0
        ? [
              accountsMessage('lifetimeCap.grossCounted', {
                  count: received.grossCounted,
              }),
          ]
        : [];
}

function hasPayouts(monitored: MonitoredAccount): boolean {
    return (
        receivedOf(monitored).cents > 0 ||
        requestedCountOf(monitored) > 0 ||
        undatedPaidOf(monitored).cents > 0
    );
}

function identityOf(monitored: MonitoredAccount, plan: Plan): PoolIdentity {
    const family = capFamilyOf(plan.id);
    switch (monitored.plan.kind) {
        case PlanKeyResolutionKind.LedgerOnly: {
            return monitored.account.firmId === plan.id.firm
                ? PoolIdentity.LedgerOnlyAtFirm
                : PoolIdentity.OtherPlan;
        }
        case PlanKeyResolutionKind.Resolved: {
            return capFamilyOf(monitored.plan.plan.id) === family
                ? PoolIdentity.SamePlan
                : PoolIdentity.OtherPlan;
        }
        case PlanKeyResolutionKind.Unresolved: {
            const stored =
                monitored.planKey === null
                    ? null
                    : (findStoredFirm(
                          monitored.planKey.firmId,
                      )?.findPlanBySerial(monitored.planKey.planSerial) ??
                      null);
            if (stored !== null) {
                return capFamilyOf(stored.id) === family
                    ? PoolIdentity.UnresolvedSamePlan
                    : PoolIdentity.OtherPlan;
            }
            return monitored.account.firmId === plan.id.firm
                ? PoolIdentity.UnidentifiedAtFirm
                : PoolIdentity.OtherPlan;
        }
    }
}

function largerFigure(
    left: PayoutLedgerTotal,
    right: PayoutLedgerTotal,
): PayoutLedgerTotal {
    return right.cents > left.cents ? right : left;
}

function listOrNone(parts: readonly AccountsPart[]): 'none' | AccountsPart {
    return parts.length === 0 ? 'none' : conjunctionPart(parts);
}

function movedLiveExclusionsIn(pool: CapPool): {
    readonly accounts: number;
    readonly cents: UsdCents;
} {
    const excludedCents = pool.members.flatMap((member) => {
        const cutoff =
            member.role === PoolRole.Certain
                ? member.monitored.movedLiveOn
                : null;
        if (cutoff === null) return [];
        const cents = afterMovedLiveOf(member.monitored, cutoff).cents;
        return cents > 0 ? cents : [];
    });
    return {
        accounts: excludedCents.length,
        cents: sumUsdCents(excludedCents),
    };
}

function nextPayoutReachOf(
    rulebookRequest: number,
    request: number,
    nextNetCents: UsdCents,
): AccountsMessage {
    const values = {
        net: centsPart(nextNetCents),
        request: dollarsPart(rulebookRequest),
    };
    return request > rulebookRequest
        ? accountsMessage('lifetimeCap.nextPayoutReachesAtMinimum', {
              ...values,
              minimum: dollarsPart(request),
          })
        : accountsMessage('lifetimeCap.nextPayoutReaches', values);
}

function perUserPoolOf(plan: Plan, context: AlertContext): CapPool {
    const candidates = [
        ...context.accounts.map((monitored) => ({
            isArchived: false,
            monitored,
        })),
        ...context.archivedAccounts.map((monitored) => ({
            isArchived: true,
            monitored,
        })),
    ]
        .filter((candidate) =>
            POOLED_STAGES.has(candidate.monitored.account.stage),
        )
        .map((candidate) => ({
            ...candidate,
            identity: identityOf(candidate.monitored, plan),
        }));
    return {
        ledgerOnly: candidates
            .filter(
                (candidate) =>
                    candidate.identity === PoolIdentity.LedgerOnlyAtFirm,
            )
            .map((candidate) => candidate.monitored),
        members: candidates.flatMap((candidate) => {
            const role = roleOf(candidate.identity, candidate.monitored);
            return role === null
                ? []
                : {
                      isArchived: candidate.isArchived,
                      monitored: candidate.monitored,
                      role,
                  };
        }),
        unidentifiedAccounts: candidates.filter(
            (candidate) =>
                candidate.identity === PoolIdentity.UnidentifiedAtFirm,
        ).length,
        unreadableArchivedAccounts: context.unreadableArchivedAccounts.filter(
            (account) =>
                POOLED_STAGES.has(account.stage) &&
                (account.firmId === null || account.firmId === plan.id.firm),
        ).length,
    };
}

function receivedBeforeOf(
    monitored: MonitoredAccount,
    cutoff: string,
): PayoutLedgerTotal {
    const preCutoffLedger = paidLedgerTotal(
        monitored.payouts.filter(
            (payout) =>
                payout.paidOn !== null &&
                compareText(payout.paidOn, cutoff) < 0,
        ),
    );
    const snapshot = monitored.latestSnapshot;
    if (snapshot?.cumulativePayoutCents == null) return preCutoffLedger;
    if (compareText(snapshot.asOf, cutoff) >= 0) {
        return reconstructedBeforeOf(
            monitored,
            cutoff,
            snapshot,
            snapshot.cumulativePayoutCents,
            preCutoffLedger,
        );
    }
    const afterSnapshotBeforeCutoff = paidLedgerTotal(
        monitored.payouts.filter(
            (payout) =>
                payout.paidOn !== null &&
                compareText(payout.paidOn, snapshot.asOf) > 0 &&
                compareText(payout.paidOn, cutoff) < 0,
        ),
    );
    return anchoredFigure(preCutoffLedger, snapshot, afterSnapshotBeforeCutoff);
}

function receivedIn(pool: CapPool): ReceivedPayouts {
    const figures = pool.members.map((member) => ({
        figure: figureOf(member.monitored, member.role),
        hasPayouts: hasPayouts(member.monitored),
        member,
        undated: undatedPaidOf(member.monitored),
    }));
    const requested = requestedLedgerTotal(
        pool.members
            .filter((member) => !member.isArchived)
            .flatMap((member) => member.monitored.payouts),
    );
    const withPayoutsIn = (role: PoolRole): number =>
        figures.filter(
            (entry) => entry.member.role === role && entry.hasPayouts,
        ).length;
    return {
        accounts: pool.members.length,
        certainCents: sumUsdCents(
            figures
                .filter((entry) => entry.member.role === PoolRole.Certain)
                .map((entry) => entry.figure.netCents),
        ),
        countedCents: sumUsdCents(
            figures.flatMap((entry) => [
                entry.figure.cents,
                entry.undated.cents,
            ]),
        ),
        exclusions: exclusionsOf(pool),
        grossCounted: figures.reduce(
            (total, entry) => total + entry.figure.grossCounted,
            0,
        ),
        movedLiveAccounts: withPayoutsIn(PoolRole.MovedLive),
        requestedCents: requested.cents,
        requestedGrossCounted: requested.grossCounted,
        undatedGrossCounted: figures.reduce(
            (total, entry) => total + entry.undated.grossCounted,
            0,
        ),
        undatedPaidPayouts: figures.reduce(
            (total, entry) => total + entry.undated.count,
            0,
        ),
        unresolvedAccounts: withPayoutsIn(PoolRole.UnresolvedPlan),
    };
}

function receivedOf(monitored: MonitoredAccount): PayoutLedgerTotal {
    const ledger = paidLedgerTotal(monitored.payouts);
    const snapshot = monitored.latestSnapshot;
    if (snapshot?.cumulativePayoutCents == null) return ledger;
    const afterSnapshot = paidLedgerTotal(
        monitored.payouts.filter(
            (payout) =>
                payout.paidOn !== null &&
                compareText(payout.paidOn, snapshot.asOf) > 0,
        ),
    );
    return anchoredFigure(ledger, snapshot, afterSnapshot);
}

function reconstructedBeforeOf(
    monitored: MonitoredAccount,
    cutoff: string,
    snapshot: AlertSnapshotRow,
    cumulativePayoutCents: UsdCents,
    preCutoffLedger: PayoutLedgerTotal,
): PayoutLedgerTotal {
    const datedSinceCutoffThroughSnapshot = paidLedgerTotal(
        monitored.payouts.filter(
            (payout) =>
                payout.paidOn !== null &&
                compareText(payout.paidOn, cutoff) >= 0 &&
                compareText(payout.paidOn, snapshot.asOf) <= 0,
        ),
    );
    const reconstructed: PayoutLedgerTotal = {
        cents: usdCents(
            Math.max(
                0,
                cumulativePayoutCents - datedSinceCutoffThroughSnapshot.cents,
            ),
        ),
        grossCounted: 0,
        netCents: usdCents(
            Math.max(
                0,
                cumulativePayoutCents -
                    datedSinceCutoffThroughSnapshot.netCents,
            ),
        ),
    };
    const counted = largerFigure(reconstructed, preCutoffLedger);
    return {
        ...counted,
        netCents: usdCents(
            Math.max(reconstructed.netCents, preCutoffLedger.netCents),
        ),
    };
}

function requestedCountOf(monitored: MonitoredAccount): number {
    return monitored.payouts.filter(
        (payout) => payout.status === PayoutStatus.Requested,
    ).length;
}

function roleOf(
    identity: PoolIdentity,
    monitored: MonitoredAccount,
): null | PoolRole {
    switch (identity) {
        case PoolIdentity.LedgerOnlyAtFirm:
        case PoolIdentity.OtherPlan:
        case PoolIdentity.UnidentifiedAtFirm: {
            return null;
        }
        case PoolIdentity.SamePlan: {
            if (monitored.account.stage !== AccountStage.Live) {
                return PoolRole.Certain;
            }
            return monitored.movedLiveOn === null
                ? PoolRole.MovedLive
                : PoolRole.Certain;
        }
        case PoolIdentity.UnresolvedSamePlan: {
            return PoolRole.UnresolvedPlan;
        }
    }
}

function scopeTextOf(scope: LifetimeCapScope): ScopeText {
    switch (scope) {
        case LifetimeCapScope.PerAccount: {
            return {
                outcome: accountsMessage('lifetimeCap.outcome.perAccount'),
                pool: accountsMessage('lifetimeCap.pool.perAccount'),
            };
        }
        case LifetimeCapScope.PerUserAcrossVariant: {
            return {
                outcome: accountsMessage('lifetimeCap.outcome.pooled'),
                pool: accountsMessage('lifetimeCap.pool.perUser'),
            };
        }
        case LifetimeCapScope.Unconfirmed: {
            return {
                outcome: accountsMessage('lifetimeCap.outcome.perAccount'),
                pool: accountsMessage('lifetimeCap.pool.unconfirmed'),
            };
        }
    }
}

function sentences(parts: readonly AccountsPart[]): AccountsPart {
    return joinedParts(parts, SENTENCE_SEPARATOR);
}

function staleRequestNoticeOf(pool: CapPool): AccountsMessage | null {
    const staleRequests = staleRequestsIn(pool);
    return staleRequests.count === 0
        ? null
        : accountsMessage('lifetimeCap.staleRequests', {
              amount: centsPart(staleRequests.cents),
              count: staleRequests.count,
          });
}

function staleRequestsIn(pool: CapPool): { cents: UsdCents; count: number } {
    const staleRequests = pool.members.filter(
        (member) => member.isArchived && requestedCountOf(member.monitored) > 0,
    );
    return {
        cents: sumUsdCents(
            staleRequests.map(
                (member) =>
                    requestedLedgerTotal(member.monitored.payouts).cents,
            ),
        ),
        count: staleRequests.length,
    };
}

function unconfirmedCounts(
    received: ReceivedPayouts,
): readonly UnconfirmedCount[] {
    return [
        ...(received.movedLiveAccounts > 0
            ? [
                  {
                      full: accountsMessage(
                          'lifetimeCap.unconfirmed.movedLiveInFull',
                          { count: received.movedLiveAccounts },
                      ),
                      short: accountsMessage(
                          'lifetimeCap.unconfirmed.movedLive',
                          { count: received.movedLiveAccounts },
                      ),
                  },
              ]
            : []),
        ...(received.unresolvedAccounts > 0
            ? [
                  unconfirmedOf(
                      accountsMessage(
                          'lifetimeCap.unconfirmed.unresolvedPlan',
                          { count: received.unresolvedAccounts },
                      ),
                  ),
              ]
            : []),
        ...(received.undatedPaidPayouts > 0
            ? [
                  unconfirmedOf(
                      accountsMessage('lifetimeCap.unconfirmed.undated', {
                          count: received.undatedPaidPayouts,
                      }),
                  ),
              ]
            : []),
    ];
}

function unconfirmedOf(message: AccountsMessage): UnconfirmedCount {
    return { full: message, short: message };
}

function undatedPaidOf(monitored: MonitoredAccount): UndatedPaid {
    return {
        ...paidLedgerTotal(monitored.undatedPayouts),
        count: monitored.undatedPayouts.filter(
            (payout) => payout.status === PayoutStatus.Paid,
        ).length,
    };
}
