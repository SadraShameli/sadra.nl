import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import { StatusRow, StatusTone } from '~/components/StatusRow';

export interface StaleCheckQuery {
    readonly data: unknown;
    readonly error: null | { readonly message: string };
}

export function StaleDataNotice({
    className,
    queries,
    subject,
}: {
    readonly className?: string;
    readonly queries: readonly StaleCheckQuery[];
    readonly subject: string;
}) {
    const stale = queries.find(
        (query) => query.error !== null && query.data !== undefined,
    );
    if (!stale?.error) return null;
    return (
        <StatusRow
            actions={<RetryFailedLoads />}
            className={className}
            detail={stale.error.message}
            title={`The ${subject} could not be refreshed`}
            tone={StatusTone.Warn}
        />
    );
}
