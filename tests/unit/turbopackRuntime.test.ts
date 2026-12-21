import { expect, it, vi } from 'vitest';

vi.mock('~/environment', () => ({}));

it('isolates PostCSS from source loaders during Turbopack builds', async () => {
    const { default: config } = await import('../../next.config.js');
    expect(config.experimental?.turbopackPluginRuntimeStrategy).toBe(
        'childProcesses',
    );
});
