import {
    type AccountsPart,
    accountsPartText,
    type AccountsText,
} from '~/lib/prop-accounts/core';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { type AccountAlert } from './AccountAlert';
import {
    type ConsistencyFinding,
    ConsistencyFindingKind,
    consistencyFindingText,
} from './ConsistencyFinding';

export type AlertMessage = AccountsPart | ConsistencyFinding;

const CONSISTENCY_FINDING_KINDS: ReadonlySet<string> = new Set(
    Object.values(ConsistencyFindingKind),
);

export function alertMessage(
    text: AccountsText,
    engineText: EngineText,
    alert: Pick<AccountAlert, 'message'>,
): string {
    const { message } = alert;
    return isConsistencyFinding(message)
        ? consistencyFindingText(text, engineText, message)
        : accountsPartText(text, message);
}

export function alertMessageKey(alert: Pick<AccountAlert, 'message'>): string {
    return JSON.stringify(alert.message);
}

function isConsistencyFinding(
    message: AlertMessage,
): message is ConsistencyFinding {
    return CONSISTENCY_FINDING_KINDS.has(message.kind);
}
