import { TRPCError } from '@trpc/server';
import { and, eq, isNull } from 'drizzle-orm';

import { type db } from '~/server/db';
import { device } from '~/server/db/schemas/iot';
import { hashDeviceToken } from '~/server/helpers/device-token';

export const DEVICE_MISMATCH_MESSAGE =
    'Token does not match the device in the payload';

export async function authenticateDevice({
    db: database,
    headers,
}: {
    db: typeof db;
    headers: Headers;
}) {
    const header = headers.get('authorization') ?? '';
    const match = /^Bearer\s+(.+)$/i.exec(header.trim());
    if (!match?.[1]) {
        throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Missing device bearer token',
        });
    }
    const tokenHash = await hashDeviceToken(match[1].trim());

    const [row] = await database
        .select({
            device_id: device.device_id,
            id: device.id,
            location_id: device.location_id,
            loudness_threshold: device.loudness_threshold,
            name: device.name,
        })
        .from(device)
        .where(
            and(
                eq(device.token_hash, tokenHash),
                isNull(device.token_revoked_at),
            ),
        )
        .limit(1);

    if (!row) {
        throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid or revoked device token',
        });
    }

    return row;
}
