import { type NextRequest, NextResponse } from 'next/server';

import {
    idPathParameterSchema,
    parseRouteParameters,
    parseSearchParameters,
    recordingsPageQuerySchema,
} from '~/lib/schemas/api';
import { readPublicDeviceRecordings } from '~/server/iot/IotPublicReads';

export async function GET(
    request: NextRequest,
    { params }: RouteContext<'/api/device/[id]/recording'>,
) {
    const parsed = parseRouteParameters(idPathParameterSchema, await params);
    if (parsed.response) return parsed.response;
    const page = parseSearchParameters(recordingsPageQuerySchema, request);
    if (page.response) return page.response;

    const result = await readPublicDeviceRecordings({
        ...page.data,
        device: { device_id: parsed.data.id },
    });

    return NextResponse.json(result.data ?? result, { status: result.status });
}
