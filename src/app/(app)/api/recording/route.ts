import { type NextRequest } from 'next/server';

import {
    parseSearchParameters,
    recordingsPageQuerySchema,
} from '~/lib/schemas/api';
import { privateJson, restErrorResponse } from '~/server/api/restRequest';
import { caller } from '~/trpc/server';

export async function GET(request: NextRequest) {
    const page = parseSearchParameters(recordingsPageQuerySchema, request);
    if (page.response) return page.response;

    try {
        const result = await caller.recording.getRecordings(page.data);
        return privateJson(result.data);
    } catch (error) {
        return restErrorResponse(error, 'iot.recording.list');
    }
}
