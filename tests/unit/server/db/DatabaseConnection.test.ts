import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { describe, expect, it } from 'vitest';

import {
    connectionTimeoutFor,
    databaseConnectionString,
    databaseTls,
} from '~/server/db/DatabaseConnection';

const NEON_URL =
    'postgres://app:pw@ep-calm-sun-123456.eu-central-1.aws.neon.tech/app?sslmode=require';

describe('connectionTimeoutFor', () => {
    it('gives a request up quickly', () => {
        expect(connectionTimeoutFor(undefined)).toBe(5000);
    });

    it('gives a build on a slow machine more time, with room for one retry in a page', () => {
        const timeout = connectionTimeoutFor(PHASE_PRODUCTION_BUILD);
        expect(timeout).toBeGreaterThanOrEqual(20_000);
        expect(timeout * 2).toBeLessThan(50_000);
    });
});

describe('databaseTls', () => {
    it('verifies the server certificate for a remote database', () => {
        expect(databaseTls(NEON_URL)).toEqual({ rejectUnauthorized: true });
    });

    it('verifies the certificate when the URL cannot be parsed', () => {
        expect(databaseTls('not a url')).toEqual({ rejectUnauthorized: true });
    });

    it.each([
        'postgres://app:pw@localhost:5432/app',
        'postgres://app:pw@127.0.0.1:5432/app',
        'postgres://app:pw@[::1]:5432/app',
        'postgres://app:pw@db.internal/app?sslmode=disable',
    ])('skips TLS for %s', (url) => {
        expect(databaseTls(url)).toBe(false);
    });
});

describe('databaseConnectionString', () => {
    it('drops driver-only parameters so the explicit TLS option wins', () => {
        expect(
            databaseConnectionString(`${NEON_URL}&uselibpqcompat=true`),
        ).toBe(
            'postgres://app:pw@ep-calm-sun-123456.eu-central-1.aws.neon.tech/app',
        );
    });
});
