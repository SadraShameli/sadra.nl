import { type NextRequest } from 'next/server';

import {
    idPathParameterSchema,
    parseRouteParameters,
    parseSearchParameters,
    recordingsPageQuerySchema,
} from '~/lib/schemas/api';
import { privateJson, restErrorResponse } from '~/server/api/restRequest';
import { caller } from '~/trpc/server';

export async function GET(
    request: NextRequest,
    { params }: RouteContext<'/api/device/[id]/recording'>,
) {
    const parsed = parseRouteParameters(idPathParameterSchema, await params);
    if (parsed.response) return parsed.response;
    const page = parseSearchParameters(recordingsPageQuerySchema, request);
    if (page.response) return page.response;

    try {
        const result = await caller.device.getDeviceRecordings({
            ...page.data,
            device: { device_id: parsed.data.id },
        });
        return privateJson(result.data ?? result, result.status);
    } catch (error) {
        return restErrorResponse(error, 'iot.device.recordings');
    }
}
