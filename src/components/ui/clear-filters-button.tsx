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
                'gap-x-1.5 px-2.5 font-normal md:max-w-max md:flex-[1_0_2.25rem] md:flex-wrap md:content-start md:justify-start md:overflow-hidden md:gap-y-0 md:*:h-full',
                className,
                !active && 'max-md:hidden md:invisible',
            )}
            data-clear-filters
            disabled={!active}
            onClick={onReset}
            title={t('clearFilters')}
            type="button"
            variant="ghost"
        >
            <X aria-hidden className="w-3.5" />
            <span className="flex items-center">{t('clearFilters')}</span>
        </Button>
    );
}
