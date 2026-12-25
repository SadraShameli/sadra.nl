'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '~/components/ui/button';
import { FILTER_CONTROL_CLASS } from '~/components/ui/filter-control';
import { cn } from '~/lib/utilities';

interface Properties {
    active: boolean;
    className?: string;
    onReset: () => void;
}

export function ClearFiltersButton({ active, className, onReset }: Properties) {
    const t = useTranslations('common.table');
    return (
        <Button
            className={cn(
                FILTER_CONTROL_CLASS,
                'w-fit gap-1.5 px-3 font-normal',
                className,
                !active && 'invisible -mt-2 h-0! min-h-0! border-0 py-0!',
            )}
            disabled={!active}
            onClick={onReset}
            type="button"
            variant="ghost"
        >
            <X className="size-3.5" /> {t('clearFilters')}
        </Button>
    );
}
