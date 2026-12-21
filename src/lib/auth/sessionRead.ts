import type { DBAdapter } from 'better-auth';

import { retryOnPoolConnectionTimeout } from '~/server/db/retryOnPoolConnectionTimeout';

export function withSessionReadRetry(adapter: DBAdapter): DBAdapter {
    return {
        ...adapter,
        findOne<T>(query: Parameters<DBAdapter['findOne']>[0]) {
            const read = () => adapter.findOne<T>(query);
            return query.model === 'session'
                ? retryOnPoolConnectionTimeout(read)
                : read();
        },
    };
}
