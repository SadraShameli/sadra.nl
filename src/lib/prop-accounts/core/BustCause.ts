import { type AccountsText } from './AccountsMessage';

export enum BustCause {
    ConsistencyBreach = 'consistency-breach',
    DailyLossLimit = 'daily-loss-limit',
    FirmRuleViolation = 'firm-rule-violation',
    Inactivity = 'inactivity',
    MaxDrawdown = 'max-drawdown',
    Unknown = 'unknown',
}

export function bustCauseLabel(text: AccountsText, value: BustCause): string {
    return text.t(`bustCause.${value}`);
}
