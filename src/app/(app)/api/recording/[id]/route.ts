import { type NextRequest, NextResponse } from 'next/server';

import {
    contentDisposition,
    ContentDispositionType,
} from '~/lib/contentDisposition';
import {
    idPathParameterSchema,
    MAX_RECORDING_BYTES,
    parseRouteParameters,
} from '~/lib/schemas/api';
import { recordingCreateProperties } from '~/lib/schemas/sensor';
import {
    authenticateDevice,
    DEVICE_MISMATCH_MESSAGE,
} from '~/server/api/deviceAuthentication';
import { readBodyWithin, restErrorResponse } from '~/server/api/restRequest';
import { db } from '~/server/db';
import { markIotRecordingsStale } from '~/server/iot/IotPublicReads';
import { findRecordingFile } from '~/server/iot/RecordingFile';
import { caller } from '~/trpc/server';

export async function GET(
    request: NextRequest,
    { params }: RouteContext<'/api/recording/[id]'>,
) {
    const parsed = parseRouteParameters(idPathParameterSchema, await params);
    if (parsed.response) return parsed.response;

    const recording = await findRecordingFile(parsed.data.id);

    if (!recording) {
        return NextResponse.json(
            { error: `Recording id ${parsed.data.id} not found`, status: 404 },
            { status: 404 },
        );
    }

    const file = recording.file;
    const size = file.length;
    const range = parseRangeHeader(request.headers.get('range'), size);

    const baseHeaders = {
        'Accept-Ranges': 'bytes',
        'Content-Disposition': contentDisposition(
            ContentDispositionType.Attachment,
            recording.file_name,
        ),
        'Content-Type': 'audio/wav',
    };

    if (range) {
        const slice = file.subarray(range.start, range.end + 1);
        return new Response(new Uint8Array(slice), {
            headers: {
                ...baseHeaders,
                'Content-Length': slice.length.toString(),
                'Content-Range': `bytes ${range.start}-${range.end}/${size}`,
            },
            status: 206,
        });
    }

    return request.headers.has('range')
        ? new Response(null, {
              headers: { ...baseHeaders, 'Content-Range': `bytes */${size}` },
              status: 416,
          })
        : new Response(new Uint8Array(file), {
              headers: { ...baseHeaders, 'Content-Length': size.toString() },
              status: 200,
          });
}

export async function POST(
    request: NextRequest,
    { params }: RouteContext<'/api/recording/[id]'>,
) {
    const parsed = parseRouteParameters(idPathParameterSchema, await params);
    if (parsed.response) return parsed.response;

    try {
        const device = await authenticateDevice({
            db,
            headers: request.headers,
        });
        if (device.device_id !== parsed.data.id) {
            return NextResponse.json(
                { error: DEVICE_MISMATCH_MESSAGE, status: 403 },
                { status: 403 },
            );
        }
        const result = await caller.recording.createRecording(
            recordingCreateProperties.parse({
                device: { device_id: parsed.data.id },
                recording: await readBodyWithin(request, MAX_RECORDING_BYTES),
            }),
        );

        if (result.status !== 201) {
            return NextResponse.json(result, { status: result.status });
        }
        markIotRecordingsStale();
        return new NextResponse(null, { status: result.status });
    } catch (error) {
        return restErrorResponse(error, 'iot.recording.create');
    }
}

function parseRangeHeader(
    header: null | string,
    size: number,
): null | { end: number; start: number } {
    if (!header) return null;
    const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
    if (!match) return null;
    const [, rawStart, rawEnd] = match;
    if (rawStart === '' && rawEnd === '') return null;
    let start: number;
    let end: number;
    if (rawStart === '') {
        const suffix = Number(rawEnd);
        if (!Number.isFinite(suffix) || suffix <= 0) return null;
        start = Math.max(0, size - suffix);
        end = size - 1;
    } else {
        start = Number(rawStart);
        end = rawEnd === '' ? size - 1 : Math.min(Number(rawEnd), size - 1);
    }
    return !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        start < 0 ||
        start >= size ||
        start > end
        ? null
        : { end, start };
}
