import { type ReactNode } from 'react';

export function OverviewGrid({ children }: { readonly children: ReactNode }) {
    return (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6.5 lg:grid-cols-[minmax(0,1.8fr)_minmax(320px,1fr)] lg:gap-x-8">
            {children}
        </div>
    );
}
