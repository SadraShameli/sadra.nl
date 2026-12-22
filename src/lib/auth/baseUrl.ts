import type { BetterAuthOptions } from 'better-auth';

export function authBaseUrl(
    serverUrl: string,
    otherHosts: readonly string[],
): BetterAuthOptions['baseURL'] {
    if (otherHosts.length === 0) return serverUrl;
    const { host, port, protocol } = new URL(serverUrl);
    const suffix = port === '' ? '' : `:${port}`;
    return {
        allowedHosts: [host, ...otherHosts.map((other) => other + suffix)],
        fallback: serverUrl,
        protocol: protocol === 'https:' ? 'https' : 'http',
    };
}
