import { type AccountsText } from './AccountsMessage';

export enum BankrollTransferKind {
    Deposit = 'deposit',
    Withdrawal = 'withdrawal',
}

export function bankrollTransferKindLabel(
    text: AccountsText,
    value: BankrollTransferKind,
): string {
    return text.t(`bankrollTransferKind.${value}`);
}
