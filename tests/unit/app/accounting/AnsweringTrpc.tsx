import type { ReactNode } from 'react';

import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
    createTRPCClient,
    routerType,
    TRPCClientError,
    type TRPCLink,
} from '@trpc/client';
import { observable } from '@trpc/server/observable';
import { useState } from 'react';

import type { AppRouter } from '~/server/api/root';

import { TRPCProvider } from '~/trpc/react';

type TrpcAnswer = (path: string, input: unknown) => unknown;

export function AnsweringTrpc({
    answer,
    children,
    client,
}: {
    readonly answer: TrpcAnswer;
    readonly children: ReactNode;
    readonly client: QueryClient;
}) {
    const [trpcClient] = useState(() =>
        createTRPCClient({
            links: [answeringLink(answer)],
            router: routerType<AppRouter>(),
        }),
    );
    return (
        <QueryClientProvider client={client}>
            <TRPCProvider queryClient={client} trpcClient={trpcClient}>
                {children}
            </TRPCProvider>
        </QueryClientProvider>
    );
}

function answeringLink(answer: TrpcAnswer): TRPCLink<AppRouter> {
    return () =>
        ({ op }) =>
            observable((observer) => {
                const send = async () => {
                    try {
                        const data = await answer(op.path, op.input);
                        observer.next({ result: { data, type: 'data' } });
                        observer.complete();
                    } catch (error) {
                        observer.error(TRPCClientError.from(error as Error));
                    }
                };
                void send();
            });
}
