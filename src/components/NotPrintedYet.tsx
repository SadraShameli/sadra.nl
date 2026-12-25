import { useTranslations } from 'next-intl';

import { cn } from '~/lib/utilities';

export function NotPrintedYet({ className }: { readonly className?: string }) {
    const t = useTranslations('common.info');
    return (
        <p
            className={cn(
                'm-0 hidden text-sm text-ink-muted print:block',
                className,
            )}
        >
            {t('notPrintedYet')}
        </p>
    );
}
