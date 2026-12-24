import {
    ActivationWindowKind,
    type DrawdownLockConfig,
    NEW_YORK_FUTURES_RESET,
    type Plan,
} from '~/lib/prop-calculator/core';
import { stableJson } from '~/lib/stableJson';

const DESCRIPTIVE_KEYS: ReadonlySet<string> = new Set([
    'availability',
    'label',
    'notes',
]);

const UNSTATED_RULES: ReadonlyMap<string, unknown> = new Map<string, unknown>(
    Object.entries({
        activationWindow: null,
        feeRefundWithFirstPayout: 0,
        holdsOvernight: false,
        isSizedInContracts: true,
        sessionReset: NEW_YORK_FUTURES_RESET,
    } satisfies Partial<Record<keyof Plan, unknown>>),
);

export function serializePlanRules(plan: Plan): string {
    const stated = Object.fromEntries(
        Object.entries(plan).filter(
            ([key, value]) =>
                !UNSTATED_RULES.has(key) || UNSTATED_RULES.get(key) !== value,
        ),
    );
    return stableJson(structuralValue(stated, plan.accountSize, 'plan'));
}

function isDrawdownLock(value: object): value is DrawdownLockConfig {
    return (
        'atProfit' in value &&
        'lockedThreshold' in value &&
        typeof value.lockedThreshold === 'function'
    );
}

function isOpenActivationWindow(value: unknown): boolean {
    return (
        typeof value === 'object' &&
        value !== null &&
        'kind' in value &&
        (value.kind === ActivationWindowKind.AtLeast ||
            value.kind === ActivationWindowKind.Kept)
    );
}

function structuralValue(
    value: unknown,
    accountSize: number,
    path: string,
): unknown {
    if (typeof value === 'function' || typeof value === 'symbol') {
        throw new TypeError(
            `serializePlanRules cannot serialize the ${typeof value} at ${path}`,
        );
    }
    if (typeof value !== 'object' || value === null) return value;
    if (Array.isArray(value)) {
        return value.map((item, index) =>
            structuralValue(item, accountSize, `${path}[${index}]`),
        );
    }
    if (value instanceof Map || value instanceof Set) {
        throw new TypeError(
            `serializePlanRules cannot serialize the collection at ${path}`,
        );
    }
    if (isDrawdownLock(value)) {
        return {
            atProfit: value.atProfit,
            lockedOffset: value.lockedThreshold(accountSize) - accountSize,
        };
    }
    return Object.fromEntries(
        Object.entries(value)
            .filter(
                ([key, nested]) =>
                    !DESCRIPTIVE_KEYS.has(key) &&
                    !isOpenActivationWindow(nested),
            )
            .map(([key, nested]) => [
                key,
                structuralValue(nested, accountSize, `${path}.${key}`),
            ]),
    );
}
