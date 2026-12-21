import { sentryBunPlugin } from '@sentry/bun/plugin';
import { build, type BunPlugin, Glob } from 'bun';
import { cp, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

const project = process.cwd();
const next = path.join(project, '.next');
const instrumentation: unknown = sentryBunPlugin({
    release: { create: false, finalize: false },
    sourcemaps: { injectDebugIds: false, upload: false },
    telemetry: false,
});
function isPlugin(value: unknown): value is BunPlugin {
    return (
        typeof value === 'object' &&
        value !== null &&
        'setup' in value &&
        typeof value.setup === 'function' &&
        'name' in value &&
        typeof value.name === 'string'
    );
}

if (!isPlugin(instrumentation))
    throw new TypeError('Invalid Sentry Bun plugin');
const initialisation: BunPlugin = {
    name: 'sentry-aot-entry',
    async setup(builder) {
        const banner = builder.config.banner;
        if (!banner) throw new Error('Missing Sentry build instrumentation');
        builder.config.banner = '';
        await writeFile('instrumentation.mjs', banner);
    },
};

async function stage(source: string, destination = source) {
    await cp(path.join(project, source), path.join(staging, destination), {
        recursive: true,
        verbatimSymlinks: true,
    });
}

const staging = await mkdtemp(path.join(next, 'aot-'));
try {
    await stage('.next/standalone/server.js', 'server.js');
    await stage('.next/standalone/.next', '.next');
    await stage('.next/static');
    await stage('public');
    await stage('src/assets/images/sadra-portrait.jpg');
    await stage('scripts/prepareRuntime.ts', 'prepareRuntime.ts');
    await symlink(
        path.join(project, 'node_modules'),
        path.join(staging, 'node_modules'),
        'junction',
    );
    await writeFile(
        path.join(staging, 'launch.mjs'),
        "import './instrumentation.mjs';\nimport './prepareRuntime.ts';\nimport './server.js';\n",
    );
    process.chdir(staging);
    const chunks = new Glob('.next/server/**/*.js');
    const fonts = new Glob('node_modules/pdfkit/js/standard-fonts/*.cjs');
    await build({
        compile: {
            aot: true,
            assets: [
                '.next',
                'public',
                'src',
                'node_modules/@img',
                'node_modules/geist/dist/fonts/geist-sans',
            ],
            autoloadDotenv: true,
            outfile: path.join(next, 'site'),
        },
        entrypoints: [
            './launch.mjs',
            ...chunks.scanSync({ dot: true }),
            ...fonts.scanSync({ followSymlinks: true }),
        ],
        plugins: [instrumentation, initialisation],
        root: staging,
        target: 'bun',
    });
} finally {
    process.chdir(project);
    await rm(staging, { recursive: true });
}
