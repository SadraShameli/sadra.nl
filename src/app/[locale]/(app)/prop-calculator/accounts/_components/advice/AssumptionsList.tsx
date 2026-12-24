import { Badge } from '~/components/ui/badge';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import { type AssumptionView } from './adviceViewModel';

export function AssumptionsList({
    assumptions,
    isFirmDataUnverified = false,
}: {
    readonly assumptions: readonly AssumptionView[];
    readonly isFirmDataUnverified?: boolean;
}) {
    const { t } = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-1">
            {isFirmDataUnverified && (
                <p className="text-sm">
                    {t.rich('advicePanel.assumptions.unverified', {
                        badge: (chunks) => (
                            <Badge asChild>
                                <span>{chunks}</span>
                            </Badge>
                        ),
                    })}
                </p>
            )}
            {assumptions.length === 0 ? (
                <EmptyState
                    size={EmptyStateSize.Compact}
                    title={t('advicePanel.assumptions.empty')}
                />
            ) : (
                <ul className="flex flex-col gap-1 text-sm">
                    {assumptions.map((assumption, index) => (
                        <li key={String(index)}>
                            {assumption.text}{' '}
                            <Badge>
                                {t(
                                    `advicePanel.assumptions.bias.${assumption.bias}`,
                                )}
                            </Badge>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
