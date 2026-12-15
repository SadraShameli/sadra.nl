import 'server-only';

export async function retryOnPoolConnectionTimeout<T>(
    operation: () => Promise<T>,
): Promise<T> {
    try {
        return await operation();
    } catch (error) {
        if (
            error instanceof Error &&
            error.cause instanceof Error &&
            error.cause.message ===
                'Connection terminated due to connection timeout'
        ) {
            return operation();
        }
        throw error;
    }
}
