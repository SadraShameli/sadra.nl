export function isWorkerImportFailure(message: string | undefined): boolean {
    return (
        !message ||
        message === 'Load failed' ||
        message.startsWith('Failed to load module script') ||
        message.includes('NetworkError when attempting to fetch resource') ||
        (message.includes('importScripts') &&
            /failed to load|networkerror/iu.test(message))
    );
}
