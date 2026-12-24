import { type LucideIcon } from 'lucide-react';

import { EmptyState } from '~/components/ui/empty-state';

export function OverviewEmpty({
    description,
    icon,
    title,
}: {
    readonly description: string;
    readonly icon: LucideIcon;
    readonly title: string;
}) {
    return (
        <EmptyState
            description={
                <span className="type-dashboard-detail">{description}</span>
            }
            icon={icon}
            title={<span className="type-dashboard-section">{title}</span>}
        />
    );
}
