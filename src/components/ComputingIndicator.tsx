import { useTranslations } from 'next-intl';

import { Spinner } from '~/components/ui/spinner';

export function ComputingIndicator() {
    const t = useTranslations('common.status');
    return (
        <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
            <Spinner aria-hidden className="size-3.5" />
            <span className="max-md:sr-only" role="status">
                {t('computing')}
            </span>
        </span>
    );
}
