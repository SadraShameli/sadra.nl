import { afterEach, expect, it, vi } from 'vitest';

const sdk = vi.hoisted(() => ({
    captureRequestError: vi.fn(),
    captureRouterTransitionStart: vi.fn(),
    init: vi.fn(),
    rewriteFramesIntegration: vi.fn(() => 'absolute paths'),
    serveTunnelIntegration: vi.fn((options: { path: string }) => ({ options })),
}));

vi.mock('@sentry/nextjs', () => sdk);

afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
});

it('serves browser events on the same origin at the configured Sentry path', async () => {
    const dsn = 'https://test@example.invalid/1';
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', dsn);
    vi.stubEnv('SENTRY_DSN', dsn);
    vi.stubEnv('NEXT_RUNTIME', 'nodejs');
    await import('~/instrumentation-client');
    const { register } = await import('~/instrumentation');
    await register();
    const tunnel = { path: '/monitoring' };
    expect(sdk.init).toHaveBeenCalledWith(expect.objectContaining({ tunnel }));
    expect(sdk.serveTunnelIntegration).toHaveBeenCalledWith(tunnel);
    expect(sdk.init).toHaveBeenCalledWith(
        expect.objectContaining({
            integrations: [{ options: tunnel }, 'absolute paths'],
        }),
    );
});
