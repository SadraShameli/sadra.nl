'use client';

import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
    createTRPCClient,
    httpBatchStreamLink,
    httpLink,
    isTRPCClientError,
    loggerLink,
    routerType,
    splitLink,
} from '@trpc/client';
import { type inferRouterInputs, type inferRouterOutputs } from '@trpc/server';
import { createTRPCContext } from '@trpc/tanstack-react-query';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import SuperJSON from 'superjson';

import type { AppRouter } from '~/server/api/root';

import { isAbortError } from '~/lib/abort';
import { documentLocale } from '~/lib/i18n/documentLocale';
import { LOCALE_HEADER } from '~/lib/i18n/localeHeader';
import { apiRoutes } from '~/lib/site/routes';
import { getPublicSiteOrigin } from '~/lib/site/url';

import { createQueryClient } from './query-client';
import { unreachableLink } from './unreachableLink';

const clientQueryClientSingleton: { current: QueryClient | undefined } = {
    current: undefined,
};
const getQueryClient = () => {
    return typeof window === 'undefined'
        ? createQueryClient()
        : (clientQueryClientSingleton.current ??= createQueryClient());
};

export const { TRPCProvider, useTRPC } = createTRPCContext<AppRouter>();
export type RouterInputs = inferRouterInputs<AppRouter>;
export type RouterOutputs = inferRouterOutputs<AppRouter>;

export const abortableQueryTransport = {
    abortOnUnmount: true,
    context: { isUnbatched: true },
};

export function TRPCReactProvider(properties: { children: React.ReactNode }) {
    const queryClient = getQueryClient();
    const unreachableText = useTranslations('errors.trpc')('unreachable');
    const trpcClient = useMemo(
        () => createClient(unreachableText),
        [unreachableText],
    );

    return (
        <QueryClientProvider client={queryClient}>
            <TRPCProvider queryClient={queryClient} trpcClient={trpcClient}>
                {properties.children}
            </TRPCProvider>
        </QueryClientProvider>
    );
}

function createClient(unreachableText: string) {
    const options = {
        headers: () =>
            new Headers({
                [LOCALE_HEADER]: documentLocale(),
                'x-trpc-source': 'nextjs-react',
            }),
        transformer: SuperJSON,
        url: getBaseUrl() + apiRoutes.trpc,
    };
    const transport = splitLink<AppRouter>({
        condition: (operation) => operation.context.isUnbatched === true,
        false: httpBatchStreamLink(options),
        true: httpLink(options),
    });
    const logger = loggerLink<AppRouter>({
        enabled: (operation) => {
            const isExpectedAbort =
                operation.direction === 'down' &&
                isTRPCClientError(operation.result) &&
                (isAbortError(operation.result.cause) ||
                    operation.result.data?.code === 'CLIENT_CLOSED_REQUEST');
            return (
                !isExpectedAbort &&
                (process.env.NODE_ENV === 'development' ||
                    (operation.direction === 'down' &&
                        operation.result instanceof Error))
            );
        },
    });
    return createTRPCClient({
        links: [unreachableLink(unreachableText), logger, transport],
        router: routerType<AppRouter>(),
    });
}

function getBaseUrl() {
    return typeof window === 'undefined'
        ? getPublicSiteOrigin()
        : window.location.origin;
}
