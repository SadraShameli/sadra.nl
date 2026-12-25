'use client';

import { type ReactNode, useEffect, useRef } from 'react';

import { scrollToStart } from './scrollToStart';

export function ChecklistFrame({
    aside,
    bar,
    children,
    view,
}: {
    readonly aside: ReactNode;
    readonly bar: ReactNode;
    readonly children: ReactNode;
    readonly view: string;
}) {
    const frame = useRef<HTMLDivElement>(null);
    useEffect(() => {
        scrollToStart(frame.current);
    }, [view]);
    return (
        <div
            className="app-trade-checklist__frame @container flex min-h-[calc(100dvh-5rem)] scroll-mt-20 flex-col gap-6"
            ref={frame}
        >
            <div className="grid grid-cols-1 items-start gap-6 @4xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="flex min-w-0 flex-col gap-6">{children}</div>
                {aside}
            </div>
            <div className="sticky bottom-0 z-10 mt-auto">{bar}</div>
        </div>
    );
}
