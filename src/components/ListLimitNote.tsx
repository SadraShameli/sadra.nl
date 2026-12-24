import { useTranslations } from 'next-intl';

import { type MessageKey } from '~/lib/i18n/Translator';
import { cn } from '~/lib/utilities';

export function ListLimitNote({
    className,
    count,
    hint,
    limit,
    noun,
}: {
    readonly className?: string;
    readonly count: number;
    readonly hint?: string;
    readonly limit: number;
    readonly noun: MessageKey<'common.listLimit'>;
}) {
    const t = useTranslations('common.listLimit');
    if (count < limit) return null;
    return (
        <p className={cn('m-0 text-xs text-muted-foreground', className)}>
            {t(noun, { limit: String(limit) })}
            {hint !== undefined && ` ${hint}`}
        </p>
    );
}
