import { cn } from '~/lib/utilities';

export const FILTER_CONTROL_CLASS =
    'h-10 rounded-full border-line-hover bg-surface text-base md:h-9 md:text-sm dark:border-line-hover dark:bg-surface';

export const FILTER_ROW_CLASS =
    'flex w-full flex-wrap items-center gap-2 max-md:[&>button]:w-auto max-md:[&>button]:max-w-full max-md:[&>button]:min-w-[calc(50%-0.25rem)] max-md:[&>button]:flex-auto max-md:[&>button]:gap-1 max-md:[&>button]:px-3 max-md:[&>button]:justify-between max-md:[&>button]:text-left';

export const FILTER_CHOICE_HEIGHT_CLASS =
    'h-auto min-h-10 py-1.5 whitespace-normal md:h-9 md:min-h-9 md:whitespace-nowrap';

export const FILTER_CHOICE_TEXT_CLASS =
    'min-w-0 line-clamp-2 md:block md:truncate';

export const FILTER_LABEL_CLASS = 'text-sm font-medium text-ink';
export const FILTER_FIELD_WIDTH = 'w-full min-w-0 md:w-40';

export const SEARCH_FIELD_CLASS = cn(
    FILTER_CONTROL_CLASS,
    'w-auto min-w-44 max-w-xs px-4 field-sizing-content',
);
