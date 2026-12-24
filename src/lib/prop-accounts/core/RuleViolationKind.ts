import { type AccountsText } from './AccountsMessage';

export enum RuleViolationKind {
    BrokeDailyStop = 'broke-daily-stop',
    ChasedLoss = 'chased-loss',
    ForcedRecovery = 'forced-recovery',
    IgnoredStop = 'ignored-stop',
    Other = 'other',
    Oversize = 'oversize',
    TiltAfterMisSize = 'tilt-after-mis-size',
    TradedWhenPayoutReady = 'traded-when-payout-ready',
    WrongInstrument = 'wrong-instrument',
}

export function ruleViolationKindLabel(
    text: AccountsText,
    value: RuleViolationKind,
): string {
    return text.t(`ruleViolationKind.${value}`);
}
