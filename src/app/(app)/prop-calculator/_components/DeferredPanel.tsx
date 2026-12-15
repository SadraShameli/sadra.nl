'use client';

import { type ReactNode } from 'react';

import { NearViewport } from '~/components/NearViewport';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';

import { PanelSkeleton } from './PanelSkeleton';

export function DeferredPanel({
    children,
    heading,
}: {
    readonly children: ReactNode;
    readonly heading?: {
        readonly as?: 'h2' | 'h3';
        readonly id: string;
        readonly title: string;
    };
}) {
    const fallback = heading ? (
        <section aria-labelledby={heading.id}>
            <ToolSectionHeading as={heading.as} id={heading.id}>
                {heading.title}
            </ToolSectionHeading>
            <PanelSkeleton />
        </section>
    ) : (
        <PanelSkeleton />
    );
    return (
        <NearViewport fallback={fallback} margin={300}>
            {children}
        </NearViewport>
    );
}
