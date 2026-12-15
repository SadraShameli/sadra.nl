import 'server-only';

const CONNECTION_TIMEOUTS = new Set([
    'Connection terminated due to connection timeout',
    'timeout exceeded when trying to connect',
]);

export async function retryOnPoolConnectionTimeout<T>(
    operation: () => Promise<T>,
): Promise<T> {
    try {
        return await operation();
    } catch (error) {
        if (
            isAcquisitionTimeout(error) ||
            (error instanceof Error && isAcquisitionTimeout(error.cause))
        ) {
            return operation();
        }
        throw error;
    }
}

function isAcquisitionTimeout(error: unknown): boolean {
    return error instanceof Error && CONNECTION_TIMEOUTS.has(error.message);
}
