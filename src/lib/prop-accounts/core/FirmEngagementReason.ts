import { type AccountsText } from './AccountsMessage';

export enum FirmEngagementReason {
    Capacity = 'capacity',
    LiveCooldown = 'live-cooldown',
    LowExpectedValue = 'low-expected-value',
    Other = 'other',
    PayoutIssue = 'payout-issue',
    RulesChanged = 'rules-changed',
    SentLive = 'sent-live',
}

export function firmEngagementReasonLabel(
    text: AccountsText,
    value: FirmEngagementReason,
): string {
    return text.t(`firmEngagementReason.${value}`);
}
