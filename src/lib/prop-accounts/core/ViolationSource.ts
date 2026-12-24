import { type AccountsText } from './AccountsMessage';

export enum ViolationSource {
    Detected = 'detected',
    Manual = 'manual',
}

export function violationSourceLabel(
    text: AccountsText,
    value: ViolationSource,
): string {
    return text.t(`violationSource.${value}`);
}
