import type * as React from 'react';

import { Loader2Icon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '~/lib/utilities';

function Spinner({ className, ...properties }: React.ComponentProps<'svg'>) {
    const t = useTranslations('common.status');
    const isHidden =
        properties['aria-hidden'] === true ||
        properties['aria-hidden'] === 'true';
    return (
        <Loader2Icon
            aria-label={isHidden ? undefined : t('loading')}
            className={cn('size-4 animate-spin', className)}
            role={isHidden ? undefined : 'status'}
            {...properties}
        />
    );
}

export { Spinner };
