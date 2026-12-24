import { expect, it, vi } from 'vitest';

import manifest from '../../package.json';
import hosting from '../../vercel.json';

vi.mock('~/environment', () => ({}));

it('isolates PostCSS from source loaders during Turbopack builds', async () => {
    const { default: config } = await import('../../next.config.js');
    expect(config.experimental?.turbopackPluginRuntimeStrategy).toBe(
        'childProcesses',
    );
});

it('never sends the query of a page address as referrer', async () => {
    const { default: config } = await import('../../next.config.js');
    const rules = await config.headers?.();
    const policies = rules
        ?.flatMap(({ headers }) => headers)
        .filter(({ key }) => key === 'Referrer-Policy');
    expect(policies).toEqual([
        { key: 'Referrer-Policy', value: 'strict-origin' },
    ]);
});

it('keeps disk writes out of the read-only AOT filesystem', async () => {
    vi.stubEnv('SITE_AOT', '1');
    vi.resetModules();
    try {
        const { default: config } = await import('../../next.config.js');
        expect(config.output).toBe('standalone');
        expect(config.cacheComponents).toBe(true);
        expect(config.images?.maximumDiskCacheSize).toBe(0);
        expect(config.experimental?.isrFlushToDisk).toBe(false);
    } finally {
        vi.unstubAllEnvs();
        vi.resetModules();
    }
});

it('installs and builds on Vercel with the Bun version the project pins', () => {
    const pinned = `bunx ${manifest.packageManager}`;
    expect(hosting.installCommand).toBe(`${pinned} install`);
    expect(hosting.buildCommand).toBe(`${pinned} run build:next`);
});
