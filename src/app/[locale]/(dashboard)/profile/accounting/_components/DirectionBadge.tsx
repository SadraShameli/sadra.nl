import { useTranslations } from 'next-intl';
import { useCallback, useMemo } from 'react';

import { Badge } from '~/components/ui/badge';
import {
    BOOKING_DIRECTIONS,
    type BookingDirection,
} from '~/lib/accounting/core/types';

export interface DirectionOption {
    readonly label: string;
    readonly value: BookingDirection;
}

export function directedAmount(
    direction: BookingDirection,
    amount: number,
): number {
    return direction === 'OUT' ? -amount : amount;
}

export function DirectionBadge({ direction }: { direction: BookingDirection }) {
    const t = useTranslations('accounting.labels.directions');
    return <Badge>{t(direction)}</Badge>;
}

export function useDirectionLabel(): (value: string) => string {
    const options = useDirectionOptions();
    return useCallback(
        (value) =>
            options.find((option) => option.value === value)?.label ?? value,
        [options],
    );
}

export function useDirectionOptions(): readonly DirectionOption[] {
    const t = useTranslations('accounting.labels.directions');
    return useMemo(
        () => BOOKING_DIRECTIONS.map((value) => ({ label: t(value), value })),
        [t],
    );
}
