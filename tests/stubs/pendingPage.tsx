import { createContext, type ReactNode, use } from 'react';

const IsPagePending = createContext(false);

export function PendingPage({ children }: { readonly children: ReactNode }) {
    return (
        <IsPagePending value>
            <span role="status">Loading</span>
            <div aria-busy="true" data-slot="pending-page" inert>
                {children}
            </div>
        </IsPagePending>
    );
}

export function useIsPagePending(): boolean {
    return use(IsPagePending);
}
