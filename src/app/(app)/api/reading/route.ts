import { type NextRequest, NextResponse } from 'next/server';

import {
    MAX_READING_BYTES,
    parseSearchParameters,
    readingsPageQuerySchema,
} from '~/lib/schemas/api';
import { readingCreateProperties } from '~/lib/schemas/sensor';
import { authenticateDevice } from '~/server/api/deviceAuthentication';
import {
    parseJsonBody,
    readBodyWithin,
    restErrorResponse,
} from '~/server/api/restRequest';
import { db } from '~/server/db';
import { markIotReadingsStale } from '~/server/iot/IotPublicReads';
import { caller } from '~/trpc/server';

export async function GET(request: NextRequest) {
    const page = parseSearchParameters(readingsPageQuerySchema, request);
    if (page.response) return page.response;

    const result = await caller.reading.getReadings(page.data);
    return NextResponse.json(result.data);
}

export async function POST(request: NextRequest) {
    try {
        await authenticateDevice({ db, headers: request.headers });
        const body = readingCreateProperties.parse(
            parseJsonBody(await readBodyWithin(request, MAX_READING_BYTES)),
        );
        const result = await caller.reading.createReading(body);

        if (result.status !== 201) {
            return NextResponse.json(result, { status: result.status });
        }
        markIotReadingsStale();
        return result.skippedSensorIds?.length
            ? NextResponse.json(
                  { skipped_sensor_ids: result.skippedSensorIds },
                  { status: 201 },
              )
            : new NextResponse(null, { status: 201 });
    } catch (error) {
        return restErrorResponse(error, 'iot.reading.create');
    }
}
