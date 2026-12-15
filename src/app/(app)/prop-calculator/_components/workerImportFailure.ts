export function isWorkerImportFailure(message: string | undefined): boolean {
    return (
        typeof message === 'string' &&
        message.includes("Failed to execute 'importScripts'") &&
        message.includes('failed to load')
    );
}
