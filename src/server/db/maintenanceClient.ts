import pg from 'pg';

import { databaseConnectionString, databaseTls } from './DatabaseConnection';

export function maintenanceClient(rawUrl: string | undefined): pg.Client {
    if (!rawUrl) throw new Error('DATABASE_URL is not set');
    if (!URL.canParse(rawUrl)) throw new Error('DATABASE_URL is not a URL');
    return new pg.Client({
        connectionString: databaseConnectionString(rawUrl),
        ssl: databaseTls(rawUrl),
    });
}
