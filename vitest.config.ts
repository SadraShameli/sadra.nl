import { defineConfig } from 'vitest/config';

const config = defineConfig({
    resolve: {
        alias: {
            'server-only': new URL(
                'tests/stubs/server-only.ts',
                import.meta.url,
            ).pathname,
            '~/': new URL('src/', import.meta.url).pathname,
        },
    },
    test: {
        coverage: {
            include: [
                'src/lib/**/*.ts',
                'src/server/helpers/**/*.ts',
                'src/server/api/routers/**/*.ts',
            ],
            provider: 'v8',
            reporter: ['text', 'html'],
        },
        env: { TZ: 'UTC' },
        exclude: ['**/node_modules/**', '**/.next/**', 'tests/e2e/**'],
        projects: [
            {
                extends: true,
                test: {
                    environment: 'node',
                    include: [
                        'tests/unit/**/*.test.ts',
                        'private/resume-seed/*.test.ts',
                    ],
                    isolate: true,
                    name: 'unit',
                    setupFiles: ['tests/stubs/intlSetup.ts'],
                },
            },
            {
                extends: true,
                test: {
                    environment: 'happy-dom',
                    include: ['tests/unit/**/*.dom.test.tsx'],
                    isolate: true,
                    name: 'dom',
                    setupFiles: [
                        'tests/stubs/intlSetup.ts',
                        'tests/stubs/domSetup.ts',
                    ],
                },
            },
        ],
        reporters: ['minimal'],
        server: { deps: { inline: ['next-intl'] } },
    },
});

export default config;
