import { connection, NextResponse } from 'next/server';

import { readPublicLocations } from '~/server/iot/IotPublicReads';

export async function GET() {
    await connection();
    const result = await readPublicLocations();
    return NextResponse.json(result.data);
}
