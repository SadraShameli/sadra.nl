import { type NextRequest, NextResponse } from 'next/server';

import {
    parseSearchParameters,
    recordingsPageQuerySchema,
} from '~/lib/schemas/api';
import { caller } from '~/trpc/server';

export async function GET(request: NextRequest) {
    const page = parseSearchParameters(recordingsPageQuerySchema, request);
    if (page.response) return page.response;

    const result = await caller.recording.getRecordings(page.data);

    return NextResponse.json(result.data);
}
