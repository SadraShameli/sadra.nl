import { WarningNote } from '~/components/WarningNote';
import {
    type BankrollBuyingPolicy,
    monthlyShortfallText,
} from '~/lib/prop-calculator/portfolioTimeline';

export function MonthlyShortfallNote({
    policy,
}: {
    readonly policy: BankrollBuyingPolicy;
}) {
    const text = monthlyShortfallText(policy);
    return text === null ? null : (
        <WarningNote className="text-xs">{text}</WarningNote>
    );
}
