import {
    PathnameContext,
    PathParamsContext,
    SearchParamsContext,
} from 'next/dist/shared/lib/hooks-client-context.shared-runtime';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { beforeAll, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { SiteAnalytics } from '~/components/SiteAnalytics';

import {
    leakedSecrets,
    RESET_URL,
    SECRETS,
} from '../lib/observability/sentryCapture';

const scripts: HTMLScriptElement[] = [];

beforeAll(async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.spyOn(document.head, 'appendChild').mockImplementation((node) => {
        if (node instanceof HTMLScriptElement) scripts.push(node);
        return node;
    });
    await act(async () => {
        createRoot(document.createElement('div')).render(
            <PathParamsContext value={{}}>
                <PathnameContext value="/reset-password">
                    <SearchParamsContext
                        value={new URLSearchParams({ token: SECRETS.urlToken })}
                    >
                        <SiteAnalytics />
                    </SearchParamsContext>
                </PathnameContext>
            </PathParamsContext>,
        );
        await Promise.resolve();
    });
});

type BeforeSend = (event: { type: string; url: string }) => unknown;

const beforeSendSchema = z.tuple([
    z.literal('beforeSend'),
    z.custom<BeforeSend>((value) => typeof value === 'function'),
]);

function beforeSendOf(queue: 'siq' | 'vaq'): BeforeSend {
    const calls = z
        .array(z.unknown())
        .parse(Reflect.get(window, queue))
        .map((call) => beforeSendSchema.safeParse(call).data?.[1]);
    const beforeSend = calls.find((call) => call !== undefined);
    if (beforeSend === undefined) throw new TypeError(`${queue} is unfiltered`);
    return beforeSend;
}

it.each(['vaq', 'siq'] as const)(
    'takes link tokens out of the page address before %s sends it',
    (queue) => {
        const beforeSend = beforeSendOf(queue);
        for (const address of [
            `https://sadra.nl/reset-password?token=${SECRETS.urlToken}&a=1`,
            `https://sadra.nl/login?callbackUrl=${encodeURIComponent(RESET_URL)}`,
            `https://sadra.nl/api/auth/magic-link/verify?token=${SECRETS.urlToken}`,
            `https://sadra.nl/api/auth/verify-email?token=${SECRETS.urlToken}`,
        ]) {
            const sent = JSON.stringify(
                beforeSend({ type: 'pageview', url: address }),
            );
            expect(sent).toContain('https://sadra.nl/');
            expect(leakedSecrets(sent)).toEqual([]);
        }
        const tags = scripts.map((script) => script.outerHTML).join('');
        expect(tags).toContain('data-sdkn');
        expect(leakedSecrets(tags)).toEqual([]);
    },
);
