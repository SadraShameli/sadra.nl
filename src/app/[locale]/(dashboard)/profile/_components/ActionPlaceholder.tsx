import { Plus } from 'lucide-react';

import { Button } from '~/components/ui/button';
import { cn } from '~/lib/utilities';

export function ActionPlaceholder({
    isOfDefaultTab = false,
    isShown = true,
    label,
}: {
    readonly isOfDefaultTab?: boolean;
    readonly isShown?: boolean;
    readonly label: string;
}) {
    return (
        <Button
            aria-hidden
            className={cn(
                'pointer-events-none not-last:hidden',
                !isShown && 'invisible',
            )}
            data-default-tab-action={isOfDefaultTab || undefined}
            data-slot="action-placeholder"
            tabIndex={-1}
            type="button"
        >
            <Plus className="size-4" />
            {label}
        </Button>
    );
}
