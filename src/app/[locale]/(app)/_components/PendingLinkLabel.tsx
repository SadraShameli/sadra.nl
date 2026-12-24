'use client';

import { useLinkStatus } from 'next/link';
import { type ReactNode } from 'react';

export function PendingLinkLabel({
    children,
}: {
    readonly children: ReactNode;
}) {
    const { pending } = useLinkStatus();
    return (
        <span
            className="transition-opacity delay-100 data-[pending=true]:opacity-50"
            data-pending={pending}
        >
            {children}
        </span>
    );
}
