import { errorText } from '~/lib/i18n/ErrorText';
import { type MessageKey } from '~/lib/i18n/Translator';
import { type Plan } from '~/lib/prop-calculator';

import { AccountEventKind } from './AccountEventKind';
import { type AccountsText } from './AccountsMessage';
import { AccountStage } from './AccountStage';
import { AccountStatus } from './AccountStatus';

export enum LifecycleOutcomeKind {
    Accepted = 'accepted',
    Rejected = 'rejected',
}

export enum LifecycleRejection {
    AccountAlreadyOpen = 'account-already-open',
    AccountNotOpen = 'account-not-open',
    AlreadyEnded = 'already-ended',
    BustedAccountStaysBusted = 'busted-account-stays-busted',
    EvalCannotConclude = 'eval-cannot-conclude',
    EvalOnInstantFundedPlan = 'eval-on-instant-funded-plan',
    FundedResetNotOffered = 'funded-reset-not-offered',
    LiveBustIsFinal = 'live-bust-is-final',
    NotActive = 'not-active',
    NotBusted = 'not-busted',
    NotEval = 'not-eval',
    NotFunded = 'not-funded',
    NotReopenable = 'not-reopenable',
    NotSuspended = 'not-suspended',
    UseFundedReset = 'use-funded-reset',
}

export interface AccountLifecycleState {
    readonly stage: AccountStage;
    readonly status: AccountStatus;
}

export type LifecycleOutcome =
    | {
          readonly kind: LifecycleOutcomeKind.Accepted;
          readonly state: AccountLifecycleState;
      }
    | {
          readonly kind: LifecycleOutcomeKind.Rejected;
          readonly reason: LifecycleRejection;
      };

export interface LifecycleRejectionContext {
    readonly facts: PlanLifecycleFacts;
    readonly stage: AccountStage | null;
}

export type PlanLifecycleFacts = Pick<Plan, 'fundedReset' | 'isInstantFunded'>;

type LifecycleMessageKey = MessageKey<'propAccounts.lifecycle'>;

const ENDED_STATUSES: ReadonlySet<AccountStatus> = new Set([
    AccountStatus.Closed,
    AccountStatus.Concluded,
]);

const REOPENABLE_STATUSES: ReadonlySet<AccountStatus> = new Set([
    AccountStatus.Busted,
    AccountStatus.Closed,
]);

export function applyLifecycleEvent(
    facts: PlanLifecycleFacts,
    state: AccountLifecycleState | null,
    event: AccountEventKind,
): LifecycleOutcome {
    if (state === null) {
        return event === AccountEventKind.Purchased
            ? accepted(
                  facts.isInstantFunded
                      ? AccountStage.Funded
                      : AccountStage.Eval,
                  AccountStatus.Active,
              )
            : rejected(LifecycleRejection.AccountNotOpen);
    }
    const stageRejection = validateStageForPlan(state.stage, facts);
    return stageRejection === null
        ? transition(facts, state, event)
        : rejected(stageRejection);
}

export function describeLifecycleRejection(
    text: AccountsText,
    reason: LifecycleRejection,
    context: LifecycleRejectionContext,
): string {
    return text.t(`lifecycle.${lifecycleRejectionKey(reason, context)}`);
}

export function lifecycleRejectionError(
    reason: LifecycleRejection,
    context: LifecycleRejectionContext,
): string {
    return errorText(
        `propAccounts.lifecycle.${lifecycleRejectionKey(reason, context)}`,
    );
}

export function validateStageForPlan(
    stage: AccountStage,
    facts: PlanLifecycleFacts,
): LifecycleRejection | null {
    switch (stage) {
        case AccountStage.Eval: {
            return facts.isInstantFunded
                ? LifecycleRejection.EvalOnInstantFundedPlan
                : null;
        }
        case AccountStage.Funded:
        case AccountStage.Live: {
            return null;
        }
    }
}

function accepted(
    stage: AccountStage,
    status: AccountStatus,
): LifecycleOutcome {
    return { kind: LifecycleOutcomeKind.Accepted, state: { stage, status } };
}

function bustedReopenRejection(
    facts: PlanLifecycleFacts,
    stage: AccountStage,
): LifecycleRejection | null {
    switch (stage) {
        case AccountStage.Eval: {
            return null;
        }
        case AccountStage.Funded: {
            return facts.fundedReset === null
                ? LifecycleRejection.FundedResetNotOffered
                : LifecycleRejection.UseFundedReset;
        }
        case AccountStage.Live: {
            return LifecycleRejection.LiveBustIsFinal;
        }
    }
}

function isBustFinalUntilReversed(state: AccountLifecycleState): boolean {
    if (state.status !== AccountStatus.Busted) return false;
    switch (state.stage) {
        case AccountStage.Eval: {
            return false;
        }
        case AccountStage.Funded:
        case AccountStage.Live: {
            return true;
        }
    }
}

function lifecycleRejectionKey(
    reason: LifecycleRejection,
    context: LifecycleRejectionContext,
): LifecycleMessageKey {
    return reason === LifecycleRejection.BustedAccountStaysBusted
        ? staysBustedKey(context)
        : reason;
}

function rejected(reason: LifecycleRejection): LifecycleOutcome {
    return { kind: LifecycleOutcomeKind.Rejected, reason };
}

function staysBustedKey(
    context: LifecycleRejectionContext,
): LifecycleMessageKey {
    switch (context.stage) {
        case AccountStage.Eval:
        case null: {
            return 'staysBusted';
        }
        case AccountStage.Funded: {
            return context.facts.fundedReset === null
                ? 'staysBustedFunded'
                : 'staysBustedFundedWithReset';
        }
        case AccountStage.Live: {
            return 'staysBustedLive';
        }
    }
}

function transition(
    facts: PlanLifecycleFacts,
    state: AccountLifecycleState,
    event: AccountEventKind,
): LifecycleOutcome {
    switch (event) {
        case AccountEventKind.Busted: {
            return state.status === AccountStatus.Active
                ? accepted(state.stage, AccountStatus.Busted)
                : rejected(LifecycleRejection.NotActive);
        }
        case AccountEventKind.BustReversed: {
            return state.status === AccountStatus.Busted
                ? accepted(state.stage, AccountStatus.Active)
                : rejected(LifecycleRejection.NotBusted);
        }
        case AccountEventKind.Closed:
        case AccountEventKind.ClosedInactivity:
        case AccountEventKind.Refunded: {
            if (ENDED_STATUSES.has(state.status)) {
                return rejected(LifecycleRejection.AlreadyEnded);
            }
            return isBustFinalUntilReversed(state)
                ? rejected(LifecycleRejection.BustedAccountStaysBusted)
                : accepted(state.stage, AccountStatus.Closed);
        }
        case AccountEventKind.Concluded: {
            if (ENDED_STATUSES.has(state.status)) {
                return rejected(LifecycleRejection.AlreadyEnded);
            }
            if (state.stage === AccountStage.Eval) {
                return rejected(LifecycleRejection.EvalCannotConclude);
            }
            return isBustFinalUntilReversed(state)
                ? rejected(LifecycleRejection.BustedAccountStaysBusted)
                : accepted(state.stage, AccountStatus.Concluded);
        }
        case AccountEventKind.Edited: {
            return accepted(state.stage, state.status);
        }
        case AccountEventKind.EvalPassed: {
            if (state.stage !== AccountStage.Eval) {
                return rejected(LifecycleRejection.NotEval);
            }
            return state.status === AccountStatus.Active
                ? accepted(AccountStage.Funded, AccountStatus.Active)
                : rejected(LifecycleRejection.NotActive);
        }
        case AccountEventKind.FundedReset: {
            if (facts.fundedReset === null) {
                return rejected(LifecycleRejection.FundedResetNotOffered);
            }
            if (state.stage !== AccountStage.Funded) {
                return rejected(LifecycleRejection.NotFunded);
            }
            return state.status === AccountStatus.Busted
                ? accepted(AccountStage.Funded, AccountStatus.Active)
                : rejected(LifecycleRejection.NotBusted);
        }
        case AccountEventKind.MovedLive: {
            if (state.stage !== AccountStage.Funded) {
                return rejected(LifecycleRejection.NotFunded);
            }
            return state.status === AccountStatus.Active
                ? accepted(AccountStage.Live, AccountStatus.Active)
                : rejected(LifecycleRejection.NotActive);
        }
        case AccountEventKind.Purchased: {
            return rejected(LifecycleRejection.AccountAlreadyOpen);
        }
        case AccountEventKind.Reopened: {
            if (!REOPENABLE_STATUSES.has(state.status)) {
                return rejected(LifecycleRejection.NotReopenable);
            }
            const bustRejection =
                state.status === AccountStatus.Busted
                    ? bustedReopenRejection(facts, state.stage)
                    : null;
            return bustRejection === null
                ? accepted(state.stage, AccountStatus.Active)
                : rejected(bustRejection);
        }
        case AccountEventKind.Resumed: {
            return state.status === AccountStatus.Suspended
                ? accepted(state.stage, AccountStatus.Active)
                : rejected(LifecycleRejection.NotSuspended);
        }
        case AccountEventKind.Suspended: {
            return state.status === AccountStatus.Active
                ? accepted(state.stage, AccountStatus.Suspended)
                : rejected(LifecycleRejection.NotActive);
        }
    }
}
