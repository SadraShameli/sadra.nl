'use client';

import { useRef } from 'react';

import { MarketStatus } from '~/lib/site/NyseBell';
import { cn } from '~/lib/utilities';

import { useNyseBell } from './useNyseBell';
import { WatchFace } from './WatchFace';

const EMPTY_CLOCK = '--:--:--';

export function Watch() {
    const watch = useRef<HTMLElement>(null);
    const bell = useNyseBell(watch);
    const isOpen = bell?.status === MarketStatus.Open;

    return (
        <figure
            aria-label="New York time and stock market status"
            className={cn(
                'app-footer__watch',
                'm-0 mx-auto flex min-w-0 flex-[0_1_380px] flex-col items-center gap-7',
            )}
            ref={watch}
        >
            <WatchFace bell={bell} className="w-[min(360px,100%)]" />

            <figcaption className="flex flex-col items-center gap-2 text-center">
                <span className="type-micro tracking-[0.24em] text-ink-muted">
                    {isOpen ? 'Closing bell in' : 'Opening bell in'}
                </span>
                <span className="type-display-figure tracking-[0.01em] text-ink tabular-nums">
                    {bell?.countdown ?? EMPTY_CLOCK}
                </span>
                <span className="type-micro tracking-[0.16em] text-ink-muted">
                    {bell?.wallClock ?? EMPTY_CLOCK} ET · REGULAR HOURS
                </span>
            </figcaption>
        </figure>
    );
}
