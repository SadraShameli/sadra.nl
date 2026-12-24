import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import { type ReasonView } from './adviceViewModel';

export function ReasonsList({
    reasons,
}: {
    readonly reasons: readonly ReasonView[];
}) {
    const { t } = useText('propAccountDetail');
    if (reasons.length === 0) {
        return (
            <EmptyState
                size={EmptyStateSize.Compact}
                title={t('advicePanel.reasonsEmpty')}
            />
        );
    }
    return (
        <ul className="flex flex-col gap-1 text-sm">
            {reasons.map((reason, index) => (
                <li key={`${reason.kind}-${String(index)}`}>{reason.text}</li>
            ))}
        </ul>
    );
}
