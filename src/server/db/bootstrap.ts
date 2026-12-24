import { maintenanceClient } from './maintenanceClient';

const REQUIRED_EXTENSIONS = ['pg_trgm'] as const;

const client = maintenanceClient(process.env.DATABASE_URL);

await client.connect();
try {
    for (const extension of REQUIRED_EXTENSIONS) {
        const started = performance.now();
        await client.query(`CREATE EXTENSION IF NOT EXISTS "${extension}"`);
        const durationMs = performance.now() - started;
        console.log(`✓ extension ${extension} (${durationMs.toFixed(0)} ms)`);
    }
} finally {
    await client.end();
}
