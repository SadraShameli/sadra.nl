'use client';

import { createContext, type ReactNode, useContext, useState } from 'react';
import { createPortal } from 'react-dom';

import { useIsClient } from '~/components/useIsClient';

const ActionsSlotContext = createContext<HTMLElement | null>(null);

export function DashboardActions({
    children,
}: {
    readonly children: ReactNode;
}) {
    const slot = useContext(ActionsSlotContext);
    const isClient = useIsClient();
    return slot === null || !isClient ? null : createPortal(children, slot);
}

export function DashboardPage({
    actions,
    children,
    description,
    title,
}: {
    readonly actions?: ReactNode;
    readonly children: ReactNode;
    readonly description: ReactNode;
    readonly title: ReactNode;
}) {
    const [slot, setSlot] = useState<HTMLElement | null>(null);
    return (
        <ActionsSlotContext value={slot}>
            <header className="mb-6.5 flex min-h-10.5 flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <h1 className="m-0 type-dashboard-title text-balance text-ink">
                        {title}
                    </h1>
                    <div className="mt-1 text-ink-muted">{description}</div>
                </div>
                <div
                    className="flex flex-wrap items-center gap-2 empty:hidden"
                    ref={setSlot}
                >
                    {actions}
                </div>
            </header>
            {children}
        </ActionsSlotContext>
    );
}
