import { TRPCError } from '@trpc/server';
import { connection, NextResponse } from 'next/server';

import { restErrorResponse } from '~/server/api/restRequest';
import { caller } from '~/trpc/server';

export async function GET() {
    await connection();
    try {
        const result = await caller.device.getDevices();
        return NextResponse.json(result.data);
    } catch (error) {
        if (error instanceof TRPCError && error.code === 'UNAUTHORIZED') {
            return NextResponse.json({ error: error.code }, { status: 401 });
        }
        return restErrorResponse(error, 'iot.device.list');
    }
}
