import { useTranslations } from 'next-intl';

import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { type MessageKey } from '~/lib/i18n/Translator';

export interface StaleCheckQuery {
    readonly data: unknown;
    readonly error: null | { readonly message: string };
}

export type StaleSubject = MessageKey<'common.refreshFailed'>;

export function StaleDataNotice({
    className,
    queries,
    subject,
}: {
    readonly className?: string;
    readonly queries: readonly StaleCheckQuery[];
    readonly subject: StaleSubject;
}) {
    const t = useTranslations('common.refreshFailed');
    const stale = queries.find(
        (query) => query.error !== null && query.data !== undefined,
    );
    if (!stale?.error) return null;
    return (
        <StatusRow
            actions={<RetryFailedLoads />}
            className={className}
            detail={stale.error.message}
            title={t(subject)}
            tone={StatusTone.Warn}
        />
    );
}
