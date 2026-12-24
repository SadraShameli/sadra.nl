import { type CSSProperties, type ReactNode } from 'react';

import { cn } from '~/lib/utilities';

export function RevealWord({
    children,
    index,
    isEmphasis,
}: {
    readonly children: ReactNode;
    readonly index: number;
    readonly isEmphasis: boolean;
}) {
    return (
        <span
            className={cn(
                'heading-word',
                isEmphasis && 'heading-word--emphasis',
            )}
            style={{ '--word-index': index } as CSSProperties}
        >
            <span className="heading-word__ink">{children}</span>
        </span>
    );
}
