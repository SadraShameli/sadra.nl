import { drizzle } from 'drizzle-orm/node-postgres';

import { maintenanceClient } from './maintenanceClient';
import { applyMigrations, failureText, namesOf } from './migrations';

const rawUrl = process.env.DATABASE_URL;

try {
    const client = maintenanceClient(rawUrl);
    try {
        await client.connect();
        const applied = await applyMigrations(drizzle(client), 'drizzle');
        console.log(
            applied.length === 0
                ? 'Nothing to apply, the database is up to date.'
                : `Applied: ${namesOf(applied)}`,
        );
    } finally {
        await client.end();
    }
} catch (error) {
    console.error(
        'Migration failed. A failing statement undoes every pending migration.',
    );
    console.error(failureText(error, rawUrl));
    process.exitCode = 1;
}
