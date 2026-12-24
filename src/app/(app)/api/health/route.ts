import { sql } from 'drizzle-orm';
import { connection, NextResponse } from 'next/server';

import { captureError } from '~/lib/observability/logger';
import { db } from '~/server/db';

export async function GET() {
    await connection();
    const startedAt = Date.now();
    try {
        await db.execute(sql`select 1`);
        return NextResponse.json(
            {
                checks: { db: 'ok' },
                latencyMs: Date.now() - startedAt,
                status: 'ok',
                timestamp: new Date().toISOString(),
            },
            { status: 200 },
        );
    } catch (error) {
        captureError(error, { tag: 'health.db' });
        return NextResponse.json(
            {
                checks: { db: 'fail' },
                latencyMs: Date.now() - startedAt,
                status: 'degraded',
                timestamp: new Date().toISOString(),
            },
            { status: 503 },
        );
    }
}
