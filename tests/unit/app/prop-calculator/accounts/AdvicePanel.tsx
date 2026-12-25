import { AdviceOutlook } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AdviceOutlook';
import { AdviceProvider } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AdviceProvider';
import { AdviceToday } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/AdviceToday';

export function AdvicePanel({
    id,
    userId = 'user-a',
}: {
    readonly id: string;
    readonly userId?: string;
}) {
    return (
        <AdviceProvider id={id} userId={userId}>
            <AdviceToday />
            <AdviceOutlook />
        </AdviceProvider>
    );
}
