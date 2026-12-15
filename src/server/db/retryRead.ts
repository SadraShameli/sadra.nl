import 'server-only';

export async function retryReadOnConnectionTimeout<T>(
    read: () => Promise<T>,
): Promise<T> {
    try {
        return await read();
    } catch (error) {
        if (
            error instanceof Error &&
            error.cause instanceof Error &&
            error.cause.message ===
                'Connection terminated due to connection timeout'
        ) {
            return read();
        }
        throw error;
    }
}
