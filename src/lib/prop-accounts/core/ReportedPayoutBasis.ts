import { type AccountsText } from './AccountsMessage';

export enum ReportedPayoutBasis {
    Gross = 'gross',
    Net = 'net',
}

export function reportedPayoutBasisLabel(
    text: AccountsText,
    value: ReportedPayoutBasis,
): string {
    return text.t(`reportedPayoutBasis.${value}`);
}
