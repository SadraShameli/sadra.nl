import { WarningNote } from '~/components/WarningNote';
import {
    type BankrollBuyingPolicy,
    purchaseOutlookText,
} from '~/lib/prop-calculator/portfolioTimeline';

export function PurchaseOutlookNote({
    policy,
}: {
    readonly policy: BankrollBuyingPolicy;
}) {
    const text = purchaseOutlookText(policy);
    return text === null ? null : (
        <WarningNote className="text-xs">{text}</WarningNote>
    );
}
