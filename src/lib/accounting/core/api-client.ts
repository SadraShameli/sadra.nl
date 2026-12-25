import 'server-only';

import { RequestPurpose } from '~/lib/accounting/core/answerText';
import { ExplainedError } from '~/lib/accounting/core/ExplainedError';
import {
    RateLimitError,
    TOO_MANY_REQUESTS,
} from '~/lib/accounting/core/provider-error';
import { errorText } from '~/lib/i18n/ErrorText';
import { withoutKeys } from '~/lib/observability/Redaction';

const FIRST_ERROR = 400;
const LONGEST_WAIT_MS = 5000;
const DEFAULT_RETRY_AFTER_MS = 1000;
const MAX_WAITS = 3;
const READ_METHOD = 'GET';

export interface ApiClientOptions {
    timeoutMs?: number;
    userAgent?: string;
}

export interface ApiRequestOptions {
    json?: unknown;
    params?: Record<string, string | undefined>;
    purpose?: RequestPurpose;
    requiresAuth?: boolean;
    signal?: AbortSignal;
}

export abstract class AccountingApiClientBase {
    private blockedUntil = 0;
    protected abstract readonly baseUrl: string;
    protected readonly timeoutMs: number;
    protected readonly userAgent: string;

    protected constructor(options: ApiClientOptions = {}) {
        this.timeoutMs = options.timeoutMs ?? 30_000;
        this.userAgent = options.userAgent ?? 'sadranl-accounting-importer/0.1';
    }

    private async send(
        method: string,
        path: string,
        { json, params, requiresAuth = true, signal }: ApiRequestOptions,
    ): Promise<{ body: unknown; retryAfterMs: number; status: number }> {
        const normalisedPath = path.startsWith('/') ? path : `/${path}`;
        const url = new URL(this.baseUrl + normalisedPath);
        if (params) {
            for (const [key, value] of Object.entries(params)) {
                if (value !== undefined) url.searchParams.set(key, value);
            }
        }
        const headers: Record<string, string> = {
            'User-Agent': this.userAgent,
            ...(json !== undefined && { 'Content-Type': 'application/json' }),
            ...(requiresAuth && (await this.authHeader())),
        };

        const controller = new AbortController();
        const timeout = setTimeout(
            () =>
                controller.abort(
                    new ExplainedError(errorText('accounting.requestTimedOut')),
                ),
            this.timeoutMs,
        );
        try {
            const response = await fetch(url, {
                body: json === undefined ? undefined : JSON.stringify(json),
                cache: 'no-store',
                headers,
                method,
                signal:
                    signal === undefined
                        ? controller.signal
                        : AbortSignal.any([controller.signal, signal]),
            });
            let body: unknown = null;
            const answer = await response.text();
            const text =
                response.status < FIRST_ERROR
                    ? answer
                    : withoutKeys(answer, this.keys());
            if (text) {
                try {
                    body = JSON.parse(text);
                } catch {
                    body = text;
                }
            }
            return {
                body,
                retryAfterMs:
                    response.status === TOO_MANY_REQUESTS
                        ? retryAfterOf(response)
                        : 0,
                status: response.status,
            };
        } finally {
            clearTimeout(timeout);
        }
    }

    async request(
        method: string,
        path: string,
        options: ApiRequestOptions = {},
    ): Promise<unknown> {
        const longestWaitMs = method === READ_METHOD ? LONGEST_WAIT_MS : 0;
        for (let waits = 0; ; waits += 1) {
            const waitMs = this.blockedUntil - Date.now();
            if (waitMs > longestWaitMs || waits > MAX_WAITS) {
                throw new RateLimitError(waitMs);
            }
            if (waitMs > 0) {
                await new Promise((resolve) => setTimeout(resolve, waitMs));
            }
            const { body, retryAfterMs, status } = await this.send(
                method,
                path,
                options,
            );
            if (status !== TOO_MANY_REQUESTS) {
                if (status >= FIRST_ERROR) {
                    this.raiseError(
                        status,
                        body,
                        options.purpose ?? RequestPurpose.Other,
                    );
                }
                return body;
            }
            this.blockedUntil = Math.max(
                this.blockedUntil,
                Date.now() + retryAfterMs,
            );
            if (method !== READ_METHOD) throw new RateLimitError(retryAfterMs);
        }
    }

    protected abstract authHeader():
        Promise<Record<string, string>> | Record<string, string>;

    protected abstract keys(): readonly string[];

    protected abstract raiseError(
        status: number,
        body: unknown,
        purpose: RequestPurpose,
    ): never;
}

function retryAfterOf(response: Response): number {
    const value = response.headers.get('Retry-After');
    if (value === null) return DEFAULT_RETRY_AFTER_MS;
    const seconds = Number(value);
    const ms = Number.isNaN(seconds)
        ? Date.parse(value) - Date.now()
        : seconds * 1000;
    return Number.isFinite(ms) ? Math.max(0, ms) : DEFAULT_RETRY_AFTER_MS;
}
