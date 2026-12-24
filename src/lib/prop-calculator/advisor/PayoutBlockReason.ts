import { type PayoutGate, type PolicyQuote } from '~/lib/prop-calculator/core';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

export enum LiveTriggerScope {
    Account = 'account',
    Firm = 'firm',
}

export enum PayoutBlockReasonKind {
    Gate = 'gate',
    PayoutPending = 'payout-pending',
    WouldTriggerLive = 'would-trigger-live',
}

export interface GatePayoutBlockReason {
    readonly gate: PayoutGate;
    readonly kind: PayoutBlockReasonKind.Gate;
}

export interface LiveTriggerInfo {
    readonly payoutsTaken: number;
    readonly scope: LiveTriggerScope;
    readonly source?: PolicyCitation;
    readonly triggerAtPayoutCount: number;
}

export type PayoutBlockReason =
    | GatePayoutBlockReason
    | PayoutPendingBlockReason
    | WouldTriggerLiveBlockReason;

export interface PayoutPendingBlockReason {
    readonly kind: PayoutBlockReasonKind.PayoutPending;
}

export type PolicyCitation = Pick<PolicyQuote, 'fetchedOn' | 'quote' | 'url'>;

export interface WouldTriggerLiveBlockReason {
    readonly kind: PayoutBlockReasonKind.WouldTriggerLive;
    readonly trigger: LiveTriggerInfo;
}

export function liveTriggerCountText(
    { format, t }: EngineText,
    trigger: LiveTriggerInfo,
): string {
    const count = t(`advisor.liveTrigger.${trigger.scope}`, {
        limit: format.exact(trigger.triggerAtPayoutCount),
        taken: format.exact(trigger.payoutsTaken),
    });
    const { source } = trigger;
    return source === undefined
        ? count
        : t('advisor.liveTrigger.withSource', {
              count,
              fetchedOn: format.date(source.fetchedOn),
              quote: source.quote,
              url: source.url,
          });
}

export function payoutAfterSnapshotReason(
    pendingPayouts: number,
): null | PayoutBlockReason {
    return pendingPayouts > 0 ? payoutPendingBlockReason() : null;
}

export function payoutBlockReasonFromGate(gate: PayoutGate): PayoutBlockReason {
    return { gate, kind: PayoutBlockReasonKind.Gate };
}

export function payoutPendingBlockReason(): PayoutBlockReason {
    return { kind: PayoutBlockReasonKind.PayoutPending };
}

export function wouldTriggerLiveBlockReason(
    trigger: LiveTriggerInfo,
): PayoutBlockReason {
    return { kind: PayoutBlockReasonKind.WouldTriggerLive, trigger };
}
