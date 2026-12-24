import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';
import {
    type BankrollBuyingPolicy,
    purchaseOutlookText,
} from '~/lib/prop-calculator/portfolioTimeline';

export function PurchaseOutlookNote({
    policy,
}: {
    readonly policy: BankrollBuyingPolicy;
}) {
    const text = purchaseOutlookText(useText('propEngine'), policy);
    return text === null ? null : (
        <WarningNote className="text-xs">{text}</WarningNote>
    );
}
