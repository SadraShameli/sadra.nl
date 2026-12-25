import 'server-only';
import { z } from 'zod';

import { type RequestPurpose } from '~/lib/accounting/core/answerText';
import { AccountingApiClientBase } from '~/lib/accounting/core/api-client';
import { ExplainedError } from '~/lib/accounting/core/ExplainedError';
import { MoneybirdApiError } from '~/lib/accounting/providers/moneybird/errors';
import {
    administrationSchema,
    type MoneybirdAdministration,
} from '~/lib/accounting/providers/moneybird/schemas';
import { errorText } from '~/lib/i18n/ErrorText';
import { withoutKeys } from '~/lib/observability/Redaction';

const BASE_URL = 'https://moneybird.com/api/v2';

export interface MoneybirdClientOptions {
    timeoutMs?: number;
}

export class MoneybirdClient extends AccountingApiClientBase {
    protected readonly baseUrl: string;

    protected readonly token: string;

    constructor(
        token: string,
        administrationId: string,
        options: MoneybirdClientOptions = {},
    ) {
        super(options);
        if (administrationId.trim().length === 0) {
            throw new ExplainedError(
                errorText('accounting.moneybirdAdministrationMissing'),
            );
        }
        this.token = token;
        this.baseUrl = `${BASE_URL}/${administrationId}`;
    }

    protected authHeader(): Record<string, string> {
        return { Authorization: `Bearer ${this.token}` };
    }

    protected keys(): readonly string[] {
        return [this.token];
    }

    protected raiseError(
        status: number,
        body: unknown,
        purpose: RequestPurpose,
    ): never {
        throw new MoneybirdApiError(status, body, purpose);
    }
}

export async function listMoneybirdAdministrations(
    token: string,
): Promise<MoneybirdAdministration[]> {
    const response = await fetch(`${BASE_URL}/administrations.json`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    const answer = await response.text();
    const text = response.status < 400 ? answer : withoutKeys(answer, [token]);
    const body: unknown = text ? JSON.parse(text) : null;
    if (response.status >= 400) {
        throw new MoneybirdApiError(response.status, body);
    }
    return z.array(administrationSchema).parse(body);
}
