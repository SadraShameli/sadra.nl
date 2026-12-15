import type { DBAdapter } from 'better-auth';

import { retryReadOnConnectionTimeout } from '~/server/db/retryRead';

export function withSessionReadRetry(adapter: DBAdapter): DBAdapter {
    return {
        ...adapter,
        findOne<T>(query: Parameters<DBAdapter['findOne']>[0]) {
            const read = () => adapter.findOne<T>(query);
            return query.model === 'session'
                ? retryReadOnConnectionTimeout(read)
                : read();
        },
    };
}
