'use client';

import {
    dehydrate,
    hydrate,
    IsRestoringProvider,
    QueryClient,
    QueryClientProvider,
    useQueryClient,
} from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { createContext, type ReactNode, use, useState } from 'react';

const IsPagePending = createContext(false);

export function PendingPage({ children }: { readonly children: ReactNode }) {
    return useIsPagePending() ? children : <HeldPage>{children}</HeldPage>;
}

export function useIsPagePending(): boolean {
    return use(IsPagePending);
}

function HeldPage({ children }: { readonly children: ReactNode }) {
    const t = useTranslations('common.status');
    const shared = useQueryClient();
    const [held] = useState(() => {
        const client = new QueryClient({
            defaultOptions: shared.getDefaultOptions(),
        });
        if (typeof window !== 'undefined') hydrate(client, dehydrate(shared));
        return client;
    });
    return (
        <QueryClientProvider client={held}>
            <IsRestoringProvider value>
                <IsPagePending value>
                    <span className="sr-only" role="status">
                        {t('loading')}
                    </span>
                    <div
                        aria-busy="true"
                        className="contents"
                        data-slot="pending-page"
                        inert
                    >
                        {children}
                    </div>
                </IsPagePending>
            </IsRestoringProvider>
        </QueryClientProvider>
    );
}
