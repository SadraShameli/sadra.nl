import { FirmId, MffuVariant, type Plan } from '~/lib/prop-calculator/core';

export interface HeldAccounts {
    readonly evaluations: number;
    readonly funded: number;
    readonly plan: Plan;
}

const LUCID_MAX_ACCOUNTS = 10;
const FTMO_MAX_TOTAL_CAPITAL = 400_000;
const FUNDEDNEXT_MAX_EVALUATION_CAPITAL = 750_000;
const MFFU_SIGNATURE_MAX_ACCOUNTS = 1;
const SHARE_TOLERANCE = 1e-9;

export function hasEvaluationPlace(
    firm: FirmId,
    held: readonly HeldAccounts[],
    plan: Plan,
): boolean {
    const evaluations = sumOf(held, (item) => item.evaluations);
    const funded = sumOf(held, (item) => item.funded);
    switch (firm) {
        case FirmId.AlphaFutures:
        case FirmId.Apex:
        case FirmId.E8Futures:
        case FirmId.E8Markets:
        case FirmId.FtmoFutures:
        case FirmId.TopStep:
        case FirmId.Tpt:
        case FirmId.Tradeify:
        case FirmId.Vest: {
            return true;
        }
        case FirmId.Ftmo: {
            const capital = sumOf(
                held,
                (item) =>
                    (item.evaluations + item.funded) * item.plan.accountSize,
            );
            return capital + plan.accountSize <= FTMO_MAX_TOTAL_CAPITAL;
        }
        case FirmId.FundedNext: {
            const capital = sumOf(
                held,
                (item) => item.evaluations * item.plan.accountSize,
            );
            return (
                capital + plan.accountSize <= FUNDEDNEXT_MAX_EVALUATION_CAPITAL
            );
        }
        case FirmId.Lucid: {
            return evaluations + funded < LUCID_MAX_ACCOUNTS;
        }
        case FirmId.Mffu: {
            if (!isSignature(plan)) return true;
            const signatures = held.filter((item) => isSignature(item.plan));
            return (
                sumOf(signatures, (item) => item.evaluations + item.funded) <
                MFFU_SIGNATURE_MAX_ACCOUNTS
            );
        }
    }
}

export function hasFundedPlace(
    held: readonly HeldAccounts[],
    plan: Plan,
): boolean {
    const taken = sumOf(
        held,
        (item) => item.funded / item.plan.maxFundedAccounts,
    );
    return taken + 1 / plan.maxFundedAccounts <= 1 + SHARE_TOLERANCE;
}

function isSignature(plan: Plan): boolean {
    return (
        plan.id.firm === FirmId.Mffu &&
        plan.id.variant === MffuVariant.Signature
    );
}

function sumOf(
    held: readonly HeldAccounts[],
    valueOf: (item: HeldAccounts) => number,
): number {
    return held.reduce((total, item) => total + valueOf(item), 0);
}
