import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import InfoPopover from '~/components/ui/info-popover';

const MISSING_VALUE_GLYPH = '–';

export function MissingValue({ reason }: { readonly reason?: ReactNode }) {
    const label = useTranslations('common.status')('notAvailable');
    return (
        <span className="inline-flex items-center gap-1.5 text-ink-muted">
            <span aria-hidden>{MISSING_VALUE_GLYPH}</span>
            <span className="sr-only">{label}</span>
            {reason === undefined ? null : (
                <InfoPopover title={label}>{reason}</InfoPopover>
            )}
        </span>
    );
}
