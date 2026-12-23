import { type AccountsText } from './AccountsMessage';

export enum FirmEngagementStatus {
    Active = 'active',
    Paused = 'paused',
    Retired = 'retired',
}

export function firmEngagementStatusLabel(
    text: AccountsText,
    value: FirmEngagementStatus,
): string {
    return text.t(`firmEngagementStatus.${value}`);
}
