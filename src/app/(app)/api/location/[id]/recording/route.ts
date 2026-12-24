import { type NextRequest, NextResponse } from 'next/server';

import {
    idPathParameterSchema,
    parseRouteParameters,
    parseSearchParameters,
    recordingsPageQuerySchema,
} from '~/lib/schemas/api';
import { readPublicLocationRecordings } from '~/server/iot/IotPublicReads';

export async function GET(
    request: NextRequest,
    { params }: RouteContext<'/api/location/[id]/recording'>,
) {
    const parsed = parseRouteParameters(idPathParameterSchema, await params);
    if (parsed.response) return parsed.response;
    const page = parseSearchParameters(recordingsPageQuerySchema, request);
    if (page.response) return page.response;

    const result = await readPublicLocationRecordings({
        ...page.data,
        location_id: parsed.data.id,
    });

    return NextResponse.json(result.data ?? result, { status: result.status });
}
