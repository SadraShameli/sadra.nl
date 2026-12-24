import { type AccountsText } from './AccountsMessage';

export enum RoundStatus {
    Closed = 'closed',
    Open = 'open',
}

export function roundStatusLabel(
    text: AccountsText,
    value: RoundStatus,
): string {
    return text.t(`roundStatus.${value}`);
}
