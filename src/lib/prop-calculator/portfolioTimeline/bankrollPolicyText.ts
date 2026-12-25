import { type EngineText } from '~/lib/prop-calculator/EngineText';

import {
    type BankrollBuyingPolicy,
    PurchaseOutlookKind,
    type WaitingLimit,
    WaitingLimitKind,
} from './types';

export function bankrollPolicyText(
    text: EngineText,
    policy: BankrollBuyingPolicy,
): string {
    const { format, t } = text;
    const { accountLimit, isDefaultLimit, liveTransferHazard, waitingLimit } =
        policy;
    const limit = format.exact(accountLimit);
    return [
        t(
            isDefaultLimit
                ? 'portfolio.buyingPolicy.planLimit'
                : 'portfolio.buyingPolicy.ownLimit',
            { limit },
        ),
        waitingLimitText(text, waitingLimit),
        ...(liveTransferHazard === null
            ? []
            : [
                  t('portfolio.buyingPolicy.liveTransfer', {
                      hazard: format.exactPercent(liveTransferHazard),
                  }),
              ]),
    ].join(' ');
}

export function nothingBoughtText(
    text: EngineText,
    policy: BankrollBuyingPolicy,
): null | string {
    return policy.purchase.kind === PurchaseOutlookKind.Nothing
        ? purchaseOutlookText(text, policy)
        : null;
}

export function purchaseOutlookText(
    { format, t }: EngineText,
    { purchase }: BankrollBuyingPolicy,
): null | string {
    switch (purchase.kind) {
        case PurchaseOutlookKind.AtRisk: {
            return t('portfolio.purchaseOutlook.atRisk', {
                budget: format.wholeOrCentsCurrency(purchase.budget),
                days: format.exact(purchase.windowDays),
                needed: format.wholeOrCentsCurrency(purchase.needed),
            });
        }
        case PurchaseOutlookKind.Covered: {
            return null;
        }
        case PurchaseOutlookKind.Nothing: {
            return t(`portfolio.purchaseOutlook.nothing.${purchase.cost}`, {
                limit: t(`portfolio.purchaseOutlook.limit.${purchase.limit}`, {
                    available: format.wholeOrCentsCurrency(purchase.available),
                }),
                needed: format.wholeOrCentsCurrency(purchase.needed),
            });
        }
    }
}

function waitingLimitText(
    { format, t }: EngineText,
    limit: null | WaitingLimit,
): string {
    if (limit === null) return t('portfolio.waitingLimit.none');
    switch (limit.kind) {
        case WaitingLimitKind.Activation:
        case WaitingLimitKind.Idle: {
            return t(`portfolio.waitingLimit.${limit.kind}`, {
                sessions: format.exact(limit.sessions),
            });
        }
        case WaitingLimitKind.AtLeast: {
            return t('portfolio.waitingLimit.at-least', {
                days: format.exact(limit.days),
                sessions: format.exact(limit.sessions),
            });
        }
        case WaitingLimitKind.Kept: {
            return t('portfolio.waitingLimit.kept');
        }
    }
}
